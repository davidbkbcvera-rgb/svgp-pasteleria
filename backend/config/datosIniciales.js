import bcrypt from 'bcryptjs';
import { Usuario } from '../modelos/usuarioModelo.js';
import { Producto } from '../modelos/productoModelo.js';
import { Pedido } from '../modelos/pedidoModelo.js';
import { Inventario } from '../modelos/inventarioModelo.js';
import { Venta } from '../modelos/ventaModelo.js';
import { Configuracion } from '../modelos/configModelo.js';
import '../modelos/mermaModelo.js';
import '../modelos/logModelo.js';

export const cargarDatosIniciales = async () => {
  if ((await Usuario.count()) === 0) {
    const hashAdmin = await bcrypt.hash('Admin123!', 10);
    const hashCaja = await bcrypt.hash('Caja123!', 10);
    const hashHorno = await bcrypt.hash('Horno123!', 10);

    await Usuario.bulkCreate([
      { username: 'admin', email: 'admin@svpg.local', password: hashAdmin, role: 'admin', name: 'Ana Martínez' },
      { username: 'caja', email: 'caja@svpg.local', password: hashCaja, role: 'cashier', name: 'Luis Gómez' },
      { username: 'horno', email: 'horno@svpg.local', password: hashHorno, role: 'baker', name: 'María Flores' }
    ]);
  }

  if ((await Producto.count()) === 0) {
    await Producto.bulkCreate([
      { name: 'Tarta de frutos rojos', category: 'Tartas', price: 38, stock: 8, recipe: 'Harina 250 g, mantequilla 120 g, frutos rojos 200 g', active: true },
      { name: 'Croissant de mantequilla', category: 'Bollería', price: 8, stock: 24, recipe: 'Harina 100 g, mantequilla 35 g, levadura 4 g', active: true },
      { name: 'Cheesecake de maracuyá', category: 'Porciones', price: 16, stock: 12, recipe: 'Queso crema 120 g, galleta 45 g, maracuyá 30 g', active: true },
      { name: 'Pan de chocolate', category: 'Bollería', price: 10, stock: 0, recipe: 'Harina 90 g, chocolate 25 g, mantequilla 20 g', active: true }
    ]);
  }

  if ((await Pedido.count()) === 0) {
    await Pedido.bulkCreate([
      { customer: 'Camila Rojas', phone: '70012345', product: 'Tarta de frutos rojos', quantity: 1, total: 76, deposit: 30, deliveryDate: '2026-12-04', status: 'En Producción', notes: 'Decoración floral' },
      { customer: 'Diego Pérez', phone: '70067890', product: 'Cheesecake de maracuyá', quantity: 1, total: 48, deposit: 0, deliveryDate: '2026-12-05', status: 'Pendiente', notes: '' }
    ]);
  }

  if ((await Inventario.count()) === 0) {
    await Inventario.bulkCreate([
      { name: 'Harina de trigo', unit: 'kg', quantity: 18, minimum: 5, expiry: '2027-01-15' },
      { name: 'Mantequilla', unit: 'kg', quantity: 2.4, minimum: 3, expiry: '2026-12-06' },
      { name: 'Chocolate cobertura', unit: 'kg', quantity: 4, minimum: 2, expiry: '2027-03-20' },
      { name: 'Frutos rojos', unit: 'kg', quantity: 1.2, minimum: 2, expiry: '2026-12-03' }
    ]);
  }

  if ((await Venta.count()) === 0) {
    await Venta.bulkCreate([
      { date: '2026-11-26', total: 428, items: 28, payment: 'Tarjeta' },
      { date: '2026-11-27', total: 516, items: 34, payment: 'Efectivo' },
      { date: '2026-11-28', total: 382, items: 25, payment: 'QR' },
      { date: '2026-11-29', total: 624, items: 41, payment: 'Efectivo' },
      { date: '2026-11-30', total: 574, items: 37, payment: 'Tarjeta' },
      { date: '2026-12-01', total: 690, items: 46, payment: 'QR' },
      { date: '2026-12-02', total: 732, items: 49, payment: 'Efectivo' }
    ]);
  }

  if ((await Configuracion.count()) === 0) {
    await Configuracion.create({
      business: 'Dulce Trigo',
      currency: 'Bs',
      categories: 'Tartas, Bollería, Porciones',
      doughs: 'Hojaldre, Quebrada, Brioche',
      fillings: 'Crema pastelera, Ganache, Frutos rojos'
    });
  }
};