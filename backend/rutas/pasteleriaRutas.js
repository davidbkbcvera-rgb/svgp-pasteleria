import express from 'express';
import {
  obtPedidos, insertaPedido, actualizaPedido,
  obtInventario, insertaInventario, actualizaInventario,
  obtMermas, insertaMerma,
  obtVentas, insertaVenta,
  obtLogs,
  obtConfiguracion, actualizaConfiguracion
} from '../controladores/pasteleriaControlador.js';

const rutas = express.Router();

rutas.get('/pedidos', obtPedidos);
rutas.post('/pedidos', insertaPedido);
rutas.patch('/pedidos/:id', actualizaPedido);

rutas.get('/inventario', obtInventario);
rutas.post('/inventario', insertaInventario);
rutas.patch('/inventario/:id', actualizaInventario);
rutas.get('/mermas', obtMermas);
rutas.post('/mermas', insertaMerma);

rutas.get('/ventas', obtVentas);
rutas.post('/ventas', insertaVenta);

rutas.get('/logs', obtLogs);

rutas.get('/configuracion', obtConfiguracion);
rutas.patch('/configuracion', actualizaConfiguracion);

export default rutas;