import express from 'express';
import cors from 'cors';
import { apiReference } from '@scalar/express-api-reference';
import { conectaDB } from './config/bd.js';
import { cargarDatosIniciales } from './config/datosIniciales.js';
import { openApiSpec } from './config/openapi.js';
import productoRutas from './rutas/productoRutas.js';
import authRutas from './rutas/authRutas.js';
import pasteleriaRutas from './rutas/pasteleriaRutas.js';

const app = express();

// Middlewares
app.use(cors());
app.use(express.json({limit: '5mb' }));

// Conectar a MySQL (XAMPP) y cargar datos iniciales
await conectaDB();
await cargarDatosIniciales();

// Documentación con Scalar (Requisito 15)
app.get('/openapi.json', (req, res) => res.json(openApiSpec));
app.use('/docs', apiReference({ url: '/openapi.json' }));

// Rutas
app.use('/auth', authRutas);
app.use('/productos', productoRutas);
app.use('/api', pasteleriaRutas);

// Iniciar servidor
const PUERTO = process.env.PORT || 3001;
app.listen(PUERTO, () => {
  console.log(`Servidor en http://localhost:${PUERTO}`);
  console.log(`Documentación Scalar en http://localhost:${PUERTO}/docs`);
});