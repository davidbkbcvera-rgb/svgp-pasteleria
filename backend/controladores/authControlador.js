import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Op } from 'sequelize';
import { check, validationResult } from 'express-validator';
import { Usuario } from '../modelos/usuarioModelo.js';
import { LogAcceso } from '../modelos/logModelo.js';

const CLAVE_JWT = 'svgp_clave_secreta_2026';

// Clasifica la contraseña en débil, intermedia o fuerte (Req. 9)
const evaluarFortaleza = (password) => {
  let puntos = 0;
  if (password.length >= 8) puntos++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) puntos++;
  if (/[0-9]/.test(password)) puntos++;
  if (/[^A-Za-z0-9]/.test(password)) puntos++;

  if (puntos <= 1) return 'debil';
  if (puntos <= 3) return 'intermedia';
  return 'fuerte';
};

// Guarda cada ingreso o salida en la tabla logs (Req. 13)
const registrarLog = async (req, username, event) => {
  const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';
  const browser = req.headers['user-agent'] || 'Desconocido';
  const ahora = new Date().toISOString().slice(0, 16).replace('T', ' ');

  await LogAcceso.create({
    user: username,
    ip: ip.replace('::ffff:', ''),
    event,
    browser: browser.slice(0, 95),
    date: ahora
  });
};

// Registro de usuario
export const registrarUsuario = async (req, res) => {
  try {
    await check('username').notEmpty().withMessage('El usuario es obligatorio').run(req);
    await check('name').notEmpty().withMessage('El nombre es obligatorio').run(req);
    await check('email').isEmail().withMessage('Correo electrónico no válido').run(req);
    await check('password').isLength({ min: 6 }).withMessage('Mínimo 6 caracteres').run(req);

    const errores = validationResult(req);
    if (!errores.isEmpty()) {
      return res.status(400).json({ mensaje: errores.array() });
    }

    const { username, email, password, role, name } = req.body;
    const fortaleza = evaluarFortaleza(password);

    if (fortaleza === 'debil') {
      return res.status(400).json({
        error: 'Contraseña débil. Usa mayúsculas, números o símbolos para que sea intermedia o fuerte.',
        fortaleza
      });
    }

    const existe = await Usuario.findOne({
      where: { [Op.or]: [{ username }, { email }] }
    });
    if (existe) {
      return res.status(400).json({ error: 'El usuario o correo ya está registrado' });
    }

    const passwordEncriptada = await bcrypt.hash(password, 10);

    const nuevo = await Usuario.create({
      username,
      email,
      password: passwordEncriptada,
      role: role || 'cashier',
      name
    });

    res.status(201).json({
      mensaje: 'Usuario registrado correctamente',
      fortaleza,
      user: { id: nuevo.id, username: nuevo.username, email: nuevo.email, role: nuevo.role, name: nuevo.name }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Login con límite de 3 intentos y log de acceso
export const loginUsuario = async (req, res) => {
  try {
    await check('username').notEmpty().withMessage('Ingrese su usuario o correo').run(req);
    await check('password').notEmpty().withMessage('Ingrese su contraseña').run(req);

    const errores = validationResult(req);
    if (!errores.isEmpty()) {
      return res.status(400).json({ mensaje: errores.array() });
    }

    const { username, password } = req.body;
    const usuario = await Usuario.findOne({
      where: { [Op.or]: [{ username }, { email: username }] }
    });

    if (!usuario) {
      return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
    }

    // Verificar bloqueo temporal (Req. 11)
    if (usuario.bloqueado_hasta && new Date() < new Date(usuario.bloqueado_hasta)) {
      const segundosRestantes = Math.ceil((new Date(usuario.bloqueado_hasta) - new Date()) / 1000);
      return res.status(423).json({
        error: `Cuenta bloqueada por 3 intentos fallidos. Intenta en ${segundosRestantes} segundos.`,
        segundosRestantes
      });
    }

    const passwordValida = await bcrypt.compare(password, usuario.password);

    if (!passwordValida) {
      const intentos = usuario.intentos_fallidos + 1;

      if (intentos >= 3) {
        const bloqueo = new Date(Date.now() + 2 * 60 * 1000); // Bloqueo por 2 minutos
        await usuario.update({ intentos_fallidos: 0, bloqueado_hasta: bloqueo });
        return res.status(423).json({
          error: 'Has fallado 3 intentos. Sistema bloqueado por 2 minutos.',
          segundosRestantes: 120
        });
      }

      await usuario.update({ intentos_fallidos: intentos });
      return res.status(401).json({
        error: `Contraseña incorrecta. Te quedan ${3 - intentos} intento(s).`,
        intentosRestantes: 3 - intentos
      });
    }

    await usuario.update({ intentos_fallidos: 0, bloqueado_hasta: null });
    await registrarLog(req, usuario.username, 'ingreso');

    const token = jwt.sign(
      { id: usuario.id, username: usuario.username, role: usuario.role },
      CLAVE_JWT,
      { expiresIn: '8h' }
    );

    res.status(200).json({
      token,
      user: {
        id: usuario.id,
        username: usuario.username,
        email: usuario.email,
        role: usuario.role,
        name: usuario.name
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Salida del sistema (Logout)
export const logoutUsuario = async (req, res) => {
  try {
    const username = req.body.username || 'desconocido';
    await registrarLog(req, username, 'salida');
    res.status(200).json({ mensaje: 'Salida registrada correctamente' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Paso 1 recuperación de contraseña (Req. 12)
// Agrega estas dos funciones auxiliares arriba de solicitarRecuperacion
const enmascararCorreo = (email) => {
  const [usuario, dominio] = email.split('@');
  if (!dominio) return email;
  return `${usuario.slice(0, 2)}***@${dominio}`;
};

const enviarCorreoCodigo = async (destinatario, nombreUsuario, codigo) => {
  const apiKey = process.env.BREVO_API_KEY;
  const remitente = process.env.EMAIL_FROM;

  // Si pruebas en local sin variables configuradas, muestra el código en la terminal
  if (!apiKey || !remitente) {
    console.log(`[LOCAL SIN API KEY] Código para ${destinatario}: ${codigo}`);
    return;
  }

  const respuesta = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'api-key': apiKey,
      'content-type': 'application/json'
    },
    body: JSON.stringify({
      sender: { name: 'Dulce Trigo - SVGP', email: remitente },
      to: [{ email: destinatario, name: nombreUsuario }],
      subject: 'Código de recuperación de contraseña - SVGP',
      htmlContent: `
        <div style="font-family: Arial, sans-serif; max-width: 480px; margin: auto; padding: 20px; border: 1px solid #e5e7eb; border-radius: 12px;">
          <h2 style="color: #174e40;">Recuperación de acceso</h2>
          <p>Hola <strong>${nombreUsuario}</strong>,</p>
          <p>Tu código de verificación para restablecer tu contraseña en <strong>Dulce Trigo (SVGP)</strong> es:</p>
          <div style="background: #f3f4f6; padding: 14px; text-align: center; font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #174e40; border-radius: 8px; margin: 16px 0;">
            ${codigo}
          </div>
          <p style="font-size: 12px; color: #6b7280;">Si no solicitaste este cambio, puedes ignorar este mensaje.</p>
        </div>
      `
    })
  });

  if (!respuesta.ok) {
    const detalle = await respuesta.text();
    throw new Error(`No se pudo enviar el correo: ${detalle}`);
  }
};

// Reemplaza solicitarRecuperacion con esta versión:
export const solicitarRecuperacion = async (req, res) => {
  try {
    const { email } = req.body;
    const usuario = await Usuario.findOne({
      where: { [Op.or]: [{ email: email || '' }, { username: email || '' }] }
    });

    if (!usuario) {
      return res.status(404).json({ error: 'No existe un usuario con ese correo o nombre' });
    }

    const codigo = Math.floor(100000 + Math.random() * 900000).toString();
    await usuario.update({ codigo_recuperacion: codigo });

    await enviarCorreoCodigo(usuario.email, usuario.name, codigo);

    res.status(200).json({
      mensaje: 'Código enviado al correo asociado',
      correoOculto: enmascararCorreo(usuario.email)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Paso 2 recuperación de contraseña (Req. 12)
export const restablecerPassword = async (req, res) => {
  try {
    const { email, codigo, nuevaPassword } = req.body;
    const usuario = await Usuario.findOne({
      where: {
        [Op.or]: [{ email: email || '' }, { username: email || '' }],
        codigo_recuperacion: codigo
      }
    });

    if (!usuario) {
      return res.status(400).json({ error: 'Código de recuperación inválido' });
    }

    const fortaleza = evaluarFortaleza(nuevaPassword || '');
    if (fortaleza === 'debil') {
      return res.status(400).json({ error: 'La nueva contraseña debe ser intermedia o fuerte' });
    }

    const passwordEncriptada = await bcrypt.hash(nuevaPassword, 10);
    await usuario.update({
      password: passwordEncriptada,
      codigo_recuperacion: null,
      intentos_fallidos: 0,
      bloqueado_hasta: null
    });

    res.status(200).json({ mensaje: 'Contraseña actualizada correctamente' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};