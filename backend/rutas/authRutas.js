import express from 'express';
import {
  registrarUsuario,
  loginUsuario,
  logoutUsuario,
  solicitarRecuperacion,
  restablecerPassword
} from '../controladores/authControlador.js';

const rutas = express.Router();

rutas.post('/registro', registrarUsuario);
rutas.post('/login', loginUsuario);
rutas.post('/logout', logoutUsuario);
rutas.post('/olvide-password', solicitarRecuperacion);
rutas.post('/restablecer-password', restablecerPassword);

export default rutas;