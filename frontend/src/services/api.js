import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

// 1. Cargar todos los datos iniciales desde MySQL (XAMPP)
export async function cargarDatosBD() {
  const [
    resProductos,
    resPedidos,
    resInventario,
    resMermas,
    resVentas,
    resLogs,
    resConfig
  ] = await Promise.all([
    axios.get(`${API_URL}/productos`),
    axios.get(`${API_URL}/api/pedidos`),
    axios.get(`${API_URL}/api/inventario`),
    axios.get(`${API_URL}/api/mermas`),
    axios.get(`${API_URL}/api/ventas`),
    axios.get(`${API_URL}/api/logs`),
    axios.get(`${API_URL}/api/configuracion`)
  ]);

  return {
    products: resProductos.data.map((p) => ({
      ...p,
      price: Number(p.price),
      stock: Number(p.stock)
    })),
    orders: resPedidos.data.map((o) => ({
      ...o,
      total: Number(o.total),
      deposit: Number(o.deposit),
      quantity: Number(o.quantity)
    })),
    inventory: resInventario.data.map((i) => ({
      ...i,
      quantity: Number(i.quantity),
      minimum: Number(i.minimum)
    })),
    waste: resMermas.data.map((m) => ({
      ...m,
      quantity: Number(m.quantity)
    })),
    sales: resVentas.data.map((s) => ({
      ...s,
      total: Number(s.total),
      items: Number(s.items)
    })),
    logs: resLogs.data,
    settings: resConfig.data || {
      business: 'Dulce Trigo',
      currency: 'Bs',
      categories: 'Tartas, Bollería, Porciones',
      doughs: 'Hojaldre, Quebrada, Brioche',
      fillings: 'Crema pastelera, Ganache, Frutos rojos'
    }
  };
}

// 2. Autenticación, bloqueo de 3 intentos, registro y log de accesos
export async function loginAPI(username, password) {
  const res = await axios.post(`${API_URL}/auth/login`, { username, password });
  return res.data;
}

export async function registrarUsuarioAPI(datos) {
  const res = await axios.post(`${API_URL}/auth/registro`, datos);
  return res.data;
}

export async function logoutAPI(username) {
  const res = await axios.post(`${API_URL}/auth/logout`, { username });
  return res.data;
}

export async function olvidePasswordAPI(email) {
  const res = await axios.post(`${API_URL}/auth/olvide-password`, { email });
  return res.data;
}

export async function restablecerPasswordAPI(email, codigo, nuevaPassword) {
  const res = await axios.post(`${API_URL}/auth/restablecer-password`, {
    email,
    codigo,
    nuevaPassword
  });
  return res.data;
}

// 3. Productos (CRUD con eliminación lógica)
export async function crearProductoAPI(producto) {
  const res = await axios.post(`${API_URL}/productos`, producto);
  return { ...res.data, price: Number(res.data.price), stock: Number(res.data.stock) };
}

export async function actualizarProductoAPI(id, producto) {
  const res = await axios.patch(`${API_URL}/productos/${id}`, producto);
  return { ...res.data, price: Number(res.data.price), stock: Number(res.data.stock) };
}

export async function eliminarProductoAPI(id) {
  const res = await axios.delete(`${API_URL}/productos/${id}`);
  return res.data;
}

// 4. Pedidos personalizados
export async function crearPedidoAPI(pedido) {
  const res = await axios.post(`${API_URL}/api/pedidos`, pedido);
  return { ...res.data, total: Number(res.data.total), deposit: Number(res.data.deposit) };
}

export async function actualizarPedidoAPI(id, datos) {
  const res = await axios.patch(`${API_URL}/api/pedidos/${id}`, datos);
  return { ...res.data, total: Number(res.data.total), deposit: Number(res.data.deposit) };
}

// 5. Inventario y Mermas
export async function crearInventarioAPI(insumo) {
  const res = await axios.post(`${API_URL}/api/inventario`, insumo);
  return { ...res.data, quantity: Number(res.data.quantity), minimum: Number(res.data.minimum) };
}

export async function crearMermaAPI(merma) {
  const res = await axios.post(`${API_URL}/api/mermas`, merma);
  return { ...res.data, quantity: Number(res.data.quantity) };
}

export async function actualizarInventarioAPI(id, datos) {
  const res = await axios.patch(`${API_URL}/api/inventario/${id}`, datos);
  return { ...res.data, quantity: Number(res.data.quantity), minimum: Number(res.data.minimum) };
}

// 6. Ventas POS
export async function crearVentaAPI(venta) {
  const res = await axios.post(`${API_URL}/api/ventas`, venta);
  return { ...res.data, total: Number(res.data.total), items: Number(res.data.items) };
}

// 7. Configuración
export async function actualizarConfiguracionAPI(config) {
  const res = await axios.patch(`${API_URL}/api/configuracion`, config);
  return res.data;
}