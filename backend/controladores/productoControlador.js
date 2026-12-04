import { Producto } from '../modelos/productoModelo.js';
import { check, validationResult } from 'express-validator';

export const obtProductos = async (req, res) => {
  try {
    const productos = await Producto.findAll();
    res.status(200).json(productos);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const obtProductoPorID = async (req, res) => {
  try {
    const producto = await Producto.findByPk(req.params.id);
    if (!producto) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    res.status(200).json(producto);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const insertaProducto = async (req, res) => {
  try {
    await check('name').notEmpty().withMessage('El nombre no puede ir vacío').run(req);
    await check('category').notEmpty().withMessage('La categoría es obligatoria').run(req);
    await check('price')
      .isNumeric().withMessage('Precio no válido')
      .custom(val => val > 0).withMessage('El precio debe ser mayor a 0')
      .run(req);
    await check('stock')
      .isInt({ min: 0 }).withMessage('El stock no puede ser negativo')
      .run(req);

    const errores = validationResult(req);
    if (!errores.isEmpty()) {
      return res.status(400).json({ mensaje: errores.array() });
    }

    const productoNuevo = await Producto.create({ ...req.body, active: true });
    res.status(201).json(productoNuevo);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const actualizaProducto = async (req, res) => {
  try {
    const producto = await Producto.findByPk(req.params.id);
    if (!producto) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    await check('name').notEmpty().withMessage('El nombre no puede ir vacío').run(req);
    await check('price')
      .isNumeric().withMessage('Precio no válido')
      .custom(val => val > 0).withMessage('El precio debe ser mayor a 0')
      .run(req);

    const errores = validationResult(req);
    if (!errores.isEmpty()) {
      return res.status(400).json({ mensaje: errores.array() });
    }

    await Producto.update(req.body, { where: { id: req.params.id } });
    const actualizado = await Producto.findByPk(req.params.id);
    res.status(200).json(actualizado);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Eliminación lógica (Req. 3): no borra el registro de MySQL, lo marca como inactivo
export const eliminaProducto = async (req, res) => {
  try {
    const producto = await Producto.findByPk(req.params.id);
    if (!producto) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    await Producto.update({ active: false }, { where: { id: req.params.id } });
    res.status(200).json({ mensaje: 'Producto eliminado lógicamente' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};