import { useEffect, useMemo, useState } from 'react';
import { FaArrowRight, FaCakeCandles, FaEye, FaEyeSlash, FaLock, FaUser } from 'react-icons/fa6';

const roles = [
  { value: 'admin', label: 'Administrador' },
  { value: 'cashier', label: 'Cajero' },
  { value: 'baker', label: 'Pastelero / Repostero' },
];

const lockKey = 'svgp-login-lock-v1';
const inputClass = 'mt-1.5 w-full rounded-xl border border-stone-200 bg-white px-3.5 py-3 text-sm text-stone-800 outline-none transition focus:border-emerald-700 focus:ring-4 focus:ring-emerald-700/10';

function getPasswordStrength(password) {
  if (!password) return 0;
  const score = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[a-z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length;
  return score <= 2 ? 1 : score <= 4 ? 2 : 3;
}

function extraerMensajeError(err, fallback) {
  if (err?.response?.data?.error) return err.response.data.error;
  if (Array.isArray(err?.response?.data?.mensaje)) {
    return err.response.data.mensaje.map((m) => m.msg).join(', ');
  }
  if (err?.message) return err.message;
  return fallback;
}

export default function AuthScreen({ onLogin, onRegister, onRequestCode, onResetPassword }) {
  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('admin');
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [captcha, setCaptcha] = useState(() => [Math.ceil(Math.random() * 8), Math.ceil(Math.random() * 8)]);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remaining, setRemaining] = useState(() =>
    Math.max(0, Math.ceil((Number(localStorage.getItem(lockKey)) - Date.now()) / 1000))
  );
  const [registerName, setRegisterName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [resetPassword, setResetPassword] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);

  const strength = useMemo(() => getPasswordStrength(newPassword), [newPassword]);
  const resetStrength = useMemo(() => getPasswordStrength(resetPassword), [resetPassword]);

  useEffect(() => {
    if (!remaining) return undefined;
    const timer = window.setTimeout(() => {
      setRemaining((value) => {
        if (value <= 1) {
          localStorage.removeItem(lockKey);
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [remaining]);

  const refrescarCaptcha = () => {
    setCaptcha([Math.ceil(Math.random() * 8), Math.ceil(Math.random() * 8)]);
    setCaptchaAnswer('');
  };

  const submitLogin = async (event) => {
    event.preventDefault();
    setError('');
    if (remaining > 0 || loading) return;

    if (Number(captchaAnswer) !== captcha[0] + captcha[1]) {
      setError('La respuesta del CAPTCHA no es correcta.');
      refrescarCaptcha();
      return;
    }

    setLoading(true);
    try {
      await onLogin(username.trim(), password, role);
      localStorage.removeItem(lockKey);
    } catch (err) {
      const segundos = err?.response?.data?.segundosRestantes;
      if (err?.response?.status === 423 && segundos) {
        localStorage.setItem(lockKey, String(Date.now() + segundos * 1000));
        setRemaining(segundos);
      }
      setError(extraerMensajeError(err, 'No se pudo iniciar sesión.'));
      refrescarCaptcha();
    } finally {
      setLoading(false);
    }
  };

  const submitRegister = async (event) => {
    event.preventDefault();
    setError('');
    if (strength < 2) {
      setError('Elige una contraseña intermedia o fuerte (mínimo 8 caracteres, mayúsculas y números).');
      return;
    }

    setLoading(true);
    try {
      await onRegister({
        name: registerName.trim(),
        username: username.trim(),
        email: registerEmail.trim(),
        password: newPassword,
        role,
      });
      setNotice('Cuenta creada y encriptada en la base de datos. Ya puedes iniciar sesión.');
      setMode('login');
      setPassword('');
      setNewPassword('');
      refrescarCaptcha();
    } catch (err) {
      setError(extraerMensajeError(err, 'No se pudo registrar el usuario.'));
    } finally {
      setLoading(false);
    }
  };

  const handleSendCode = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);
    try {
      const res = await onRequestCode(username.trim());
      setCodeSent(true);
      setNotice(`Código enviado (Demo académico: ${res.codigoDemo}). Ingrésalo abajo con tu nueva contraseña.`);
    } catch (err) {
      setError(extraerMensajeError(err, 'No se pudo generar el código.'));
    } finally {
      setLoading(false);
    }
  };

  const submitReset = async (event) => {
    event.preventDefault();
    setError('');
    if (resetStrength < 2) {
      setError('La nueva contraseña debe ser intermedia o fuerte.');
      return;
    }

    setLoading(true);
    try {
      await onResetPassword(username.trim(), resetCode.trim(), resetPassword);
      setNotice('Contraseña actualizada en MySQL. Inicia sesión con tu nueva clave.');
      setMode('login');
      setResetCode('');
      setResetPassword('');
      setCodeSent(false);
      refrescarCaptcha();
    } catch (err) {
      setError(extraerMensajeError(err, 'No se pudo restablecer la contraseña.'));
    } finally {
      setLoading(false);
    }
  };

  const changeMode = (next) => {
    setMode(next);
    setError('');
    setNotice('');
    setCodeSent(false);
    if (next === 'register') setRole('cashier');
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f5ef] px-4 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[2rem] bg-white shadow-2xl shadow-stone-900/10 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="relative hidden min-h-[680px] flex-col justify-between overflow-hidden bg-[#174e40] p-10 text-white lg:flex">
          <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-emerald-300/10" />
          <div className="absolute -bottom-24 -left-20 h-80 w-80 rounded-full border-[42px] border-amber-200/10" />
          <div className="relative z-10 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-[#174e40]">
              <FaCakeCandles size={22} />
            </div>
            <div>
              <p className="font-semibold tracking-wide">Dulce Trigo</p>
              <p className="text-xs text-emerald-100/70">Sistema de gestión SVGP</p>
            </div>
          </div>
          <div className="relative z-10 max-w-sm">
            <span className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-emerald-50">
              Hecho para el obrador
            </span>
            <h1 className="mt-6 text-4xl font-semibold leading-tight">
              Cada detalle cuenta. Cada día, más dulce.
            </h1>
            <p className="mt-4 leading-7 text-emerald-50/75">
              Gestiona ventas, recetas, pedidos personalizados e inventario desde un solo lugar.
            </p>
            <div className="mt-8 grid grid-cols-3 gap-3 text-center">
              {[
                ['01', 'Vitrina'],
                ['02', 'Pedidos'],
                ['03', 'Producción'],
              ].map(([number, label]) => (
                <div key={label} className="rounded-2xl border border-white/10 bg-white/5 p-3">
                  <p className="text-lg font-semibold">{number}</p>
                  <p className="mt-1 text-[11px] text-emerald-50/70">{label}</p>
                </div>
              ))}
            </div>
          </div>
          <p className="relative z-10 text-xs text-emerald-50/55">
            Dulce Trigo · Sistema de Ventas y Gestión para Pastelería
          </p>
        </section>

        <section className="flex items-center justify-center p-6 sm:p-10">
          <div className="w-full max-w-md">
            <div className="mb-8 flex items-center gap-3 lg:hidden">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#174e40] text-white">
                <FaCakeCandles />
              </div>
              <div>
                <p className="font-semibold text-stone-900">Dulce Trigo</p>
                <p className="text-xs text-stone-500">Sistema de Ventas y Gestión</p>
              </div>
            </div>
            <p className="text-sm font-semibold text-emerald-800">PANEL DE PASTELERÍA</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-stone-900">
              {mode === 'login' ? '¡Qué bueno verte!' : mode === 'register' ? 'Crear una cuenta' : 'Recuperar acceso'}
            </h2>
            <p className="mt-2 text-sm text-stone-500">
              {mode === 'login'
                ? 'Ingresa tus datos para continuar.'
                : mode === 'register'
                ? 'Completa tus datos para unirte al equipo.'
                : 'Solicita un código para restablecer tu contraseña.'}
            </p>

            {notice && <p className="mt-5 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</p>}
            {error && (
              <p role="alert" className="mt-5 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {error}
              </p>
            )}

            {mode === 'login' && (
              <form className="mt-7 space-y-4" onSubmit={submitLogin}>
                <label className="block text-sm font-medium text-stone-700">
                  Usuario o correo
                  <span className="relative block">
                    <FaUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
                    <input
                      className={`${inputClass} pl-10`}
                      autoComplete="username"
                      required
                      value={username}
                      onChange={(event) => setUsername(event.target.value)}
                      placeholder="Tu usuario"
                    />
                  </span>
                </label>
                <label className="block text-sm font-medium text-stone-700">
                  Contraseña
                  <span className="relative block">
                    <FaLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
                    <input
                      className={`${inputClass} pl-10 pr-11`}
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      aria-label="Mostrar u ocultar contraseña"
                      onClick={() => setShowPassword((value) => !value)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400"
                    >
                      {showPassword ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </span>
                </label>
                <label className="block text-sm font-medium text-stone-700">
                  Rol
                  <select className={inputClass} value={role} onChange={(event) => setRole(event.target.value)}>
                    {roles.map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="grid grid-cols-[1fr_125px] items-end gap-3">
                  <label className="block text-sm font-medium text-stone-700">
                    Verificación
                    <input
                      className={inputClass}
                      inputMode="numeric"
                      required
                      value={captchaAnswer}
                      onChange={(event) => setCaptchaAnswer(event.target.value)}
                      placeholder="Resultado"
                    />
                  </label>
                  <div className="rounded-xl border border-dashed border-stone-300 bg-stone-50 px-2 py-3 text-center text-sm font-semibold text-stone-700">
                    ¿Cuánto es {captcha[0]} + {captcha[1]}?
                  </div>
                </div>
                {remaining > 0 && (
                  <p className="text-sm font-medium text-rose-700">
                    Formulario bloqueado. Intenta nuevamente en {remaining} s.
                  </p>
                )}
                <button
                  disabled={remaining > 0 || loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#174e40] px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-[#103b30] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading ? 'Verificando...' : 'Ingresar'} <FaArrowRight />
                </button>
                <button
                  type="button"
                  onClick={() => changeMode('forgot')}
                  className="w-full text-center text-sm font-medium text-emerald-800 hover:underline"
                >
                  ¿Olvidaste tu contraseña?
                </button>
                <p className="text-center text-sm text-stone-500">
                  ¿Aún no tienes cuenta?{' '}
                  <button
                    type="button"
                    onClick={() => changeMode('register')}
                    className="font-semibold text-emerald-800 hover:underline"
                  >
                    Regístrate
                  </button>
                </p>
                <div className="rounded-xl bg-stone-50 p-3 text-xs leading-5 text-stone-500">
                  <strong className="text-stone-700">Usuarios: </strong> admin / Admin123! · caja / Caja123! · horno / Horno123!
                </div>
              </form>
            )}

            {mode === 'register' && (
              <form className="mt-7 space-y-4" onSubmit={submitRegister}>
                <label className="block text-sm font-medium text-stone-700">
                  Nombre completo
                  <input
                    className={inputClass}
                    required
                    minLength="2"
                    value={registerName}
                    onChange={(event) => setRegisterName(event.target.value)}
                    placeholder="Tu nombre"
                  />
                </label>
                <label className="block text-sm font-medium text-stone-700">
                  Usuario
                  <input
                    className={inputClass}
                    required
                    minLength="3"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    placeholder="Nombre de usuario"
                  />
                </label>
                <label className="block text-sm font-medium text-stone-700">
                  Correo electrónico
                  <input
                    className={inputClass}
                    required
                    type="email"
                    value={registerEmail}
                    onChange={(event) => setRegisterEmail(event.target.value)}
                    placeholder="nombre@correo.com"
                  />
                </label>
                <label className="block text-sm font-medium text-stone-700">
                  Rol
                  <select className={inputClass} value={role} onChange={(event) => setRole(event.target.value)}>
                    {roles
                      .filter((item) => item.value !== 'admin')
                      .map((item) => (
                        <option key={item.value} value={item.value}>
                          {item.label}
                        </option>
                      ))}
                  </select>
                </label>
                <label className="block text-sm font-medium text-stone-700">
                  Contraseña
                  <input
                    className={inputClass}
                    type="password"
                    required
                    minLength="8"
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    placeholder="Mínimo 8 caracteres, mayúscula y número"
                  />
                </label>
                <div>
                  <div className="flex gap-1.5">
                    {[1, 2, 3].map((step) => (
                      <span
                        key={step}
                        className={`h-1.5 flex-1 rounded-full ${
                          strength >= step
                            ? strength === 1
                              ? 'bg-rose-500'
                              : strength === 2
                              ? 'bg-amber-500'
                              : 'bg-emerald-600'
                            : 'bg-stone-200'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="mt-1.5 text-xs text-stone-500">
                    Seguridad: {['sin contraseña', 'débil', 'intermedia', 'fuerte'][strength]}
                  </p>
                </div>
                <button
                  disabled={loading}
                  className="w-full rounded-xl bg-[#174e40] px-4 py-3.5 text-sm font-semibold text-white hover:bg-[#103b30] disabled:opacity-50"
                >
                  {loading ? 'Registrando...' : 'Crear cuenta'}
                </button>
                <p className="text-center text-sm text-stone-500">
                  ¿Ya tienes cuenta?{' '}
                  <button
                    type="button"
                    onClick={() => changeMode('login')}
                    className="font-semibold text-emerald-800 hover:underline"
                  >
                    Inicia sesión
                  </button>
                </p>
              </form>
            )}

            {mode === 'forgot' && (
              <div className="mt-7 space-y-4">
                <form className="space-y-4" onSubmit={handleSendCode}>
                  <label className="block text-sm font-medium text-stone-700">
                    Usuario o correo registrado
                    <input
                      className={inputClass}
                      required
                      value={username}
                      onChange={(event) => setUsername(event.target.value)}
                      placeholder="Ej. admin o admin@svpg.local"
                    />
                  </label>
                  <button
                    disabled={loading}
                    className="w-full rounded-xl border border-emerald-800 px-4 py-2.5 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 disabled:opacity-50"
                  >
                    {codeSent ? 'Reenviar código de verificación' : '1. Solicitar código de recuperación'}
                  </button>
                </form>

                {codeSent && (
                  <form className="space-y-4 border-t border-stone-200 pt-4" onSubmit={submitReset}>
                    <label className="block text-sm font-medium text-stone-700">
                      Código de 6 dígitos
                      <input
                        className={inputClass}
                        required
                        value={resetCode}
                        onChange={(event) => setResetCode(event.target.value)}
                        placeholder="Ingresa el código recibido"
                      />
                    </label>
                    <label className="block text-sm font-medium text-stone-700">
                      Nueva contraseña
                      <input
                        className={inputClass}
                        type="password"
                        required
                        minLength="8"
                        value={resetPassword}
                        onChange={(event) => setResetPassword(event.target.value)}
                        placeholder="Mínimo 8 caracteres, mayúscula y número"
                      />
                    </label>
                    <button
                      disabled={loading}
                      className="w-full rounded-xl bg-[#174e40] px-4 py-3.5 text-sm font-semibold text-white hover:bg-[#103b30] disabled:opacity-50"
                    >
                      2. Restablecer contraseña
                    </button>
                  </form>
                )}

                <button
                  type="button"
                  onClick={() => changeMode('login')}
                  className="w-full text-center text-sm font-medium text-emerald-800 hover:underline"
                >
                  Volver a iniciar sesión
                </button>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}