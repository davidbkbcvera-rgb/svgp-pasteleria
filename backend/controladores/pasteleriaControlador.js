import { check, validationResult } from 'express-validator';
import { Pedido } from '../modelos/pedidoModelo.js';
import { Inventario } from '../modelos/inventarioModelo.js';
import { Merma } from '../modelos/mermaModelo.js';
import { Venta } from '../modelos/ventaModelo.js';
import { Producto } from '../modelos/productoModelo.js';
import { LogAcceso } from '../modelos/logModelo.js';
import { Configuracion } from '../modelos/configModelo.js';

// --- PEDIDOS PERSONALIZADOS ---
export const obtPedidos = async (req, res) => {
  try {
    const pedidos = await Pedido.findAll();
    res.status(200).json(pedidos);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const insertaPedido = async (req, res) => {
  try {
    await check('customer').notEmpty().withMessage('El cliente es obligatorio').run(req);
    await check('product').notEmpty().withMessage('El producto es obligatorio').run(req);
    await check('total').isNumeric().custom(v => v > 0).withMessage('Total no válido').run(req);

    const errores = validationResult(req);
    if (!errores.isEmpty()) return res.status(400).json({ mensaje: errores.array() });

    const nuevo = await Pedido.create(req.body);
    res.status(201).json(nuevo);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const actualizaPedido = async (req, res) => {
  try {
    await Pedido.update(req.body, { where: { id: req.params.id } });
    const actualizado = await Pedido.findByPk(req.params.id);
    res.status(200).json(actualizado);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// --- INVENTARIO Y MERMAS ---
export const obtInventario = async (req, res) => {
  try {
    const items = await Inventario.findAll();
    res.status(200).json(items);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const insertaInventario = async (req, res) => {
  try {
    await check('name').notEmpty().withMessage('Nombre requerido').run(req);
    await check('quantity').isNumeric().custom(v => v >= 0).withMessage('Cantidad inválida').run(req);

    const errores = validationResult(req);
    if (!errores.isEmpty()) return res.status(400).json({ mensaje: errores.array() });

    const nuevo = await Inventario.create(req.body);
    res.status(201).json(nuevo);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
export const actualizaInventario = async (req, res) => {
  try {
    const insumo = await Inventario.findByPk(req.params.id);
    if (!insumo) {
      return res.status(404).json({ error: 'Insumo no encontrado' });
    }
    await insumo.update(req.body);
    res.status(200).json(insumo);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const obtMermas = async (req, res) => {
  try {
    const mermas = await Merma.findAll();
    res.status(200).json(mermas);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const insertaMerma = async (req, res) => {
  try {
    await check('name').notEmpty().withMessage('Insumo requerido').run(req);
    await check('quantity').isNumeric().custom(v => v > 0).withMessage('Cantidad inválida').run(req);

    const errores = validationResult(req);
    if (!errores.isEmpty()) return res.status(400).json({ mensaje: errores.array() });

    const { itemId, name, quantity, reason, date } = req.body;
    const nueva = await Merma.create({ name, quantity, reason, date });

    if (itemId) {
      const insumo = await Inventario.findByPk(itemId);
      if (insumo) {
        const nuevaCantidad = Math.max(0, Number(insumo.quantity) - Number(quantity));
        await insumo.update({ quantity: nuevaCantidad.toFixed(2) });
      }
    }

    res.status(201).json(nueva);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// --- VENTAS POS ---
export const obtVentas = async (req, res) => {
  try {
    const ventas = await Venta.findAll();
    res.status(200).json(ventas);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const insertaVenta = async (req, res) => {
  try {
    const { date, total, items, payment, cart } = req.body;
    const nuevaVenta = await Venta.create({ date, total, items, payment });

    // Descuenta el stock de cada producto vendido
    if (Array.isArray(cart)) {
      for (const item of cart) {
        const prod = await Producto.findByPk(item.id);
        if (prod) {
          const nuevoStock = Math.max(0, prod.stock - item.qty);
          await prod.update({ stock: nuevoStock });
        }
      }
    }
    res.status(201).json(nuevaVenta);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// --- LOG DE ACCESOS Y CONFIGURACIÓN ---
export const obtLogs = async (req, res) => {
  try {
    const logs = await LogAcceso.findAll({ order: [['id', 'DESC']] });
    res.status(200).json(logs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const obtConfiguracion = async (req, res) => {
  try {
    const config = await Configuracion.findOne();
    res.status(200).json(config);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const actualizaConfiguracion = async (req, res) => {
  try {
    const config = await Configuracion.findOne();
    if (config) {
      await config.update(req.body);
      return res.status(200).json(config);
    }
    const nueva = await Configuracion.create(req.body);
    res.status(201).json(nueva);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
