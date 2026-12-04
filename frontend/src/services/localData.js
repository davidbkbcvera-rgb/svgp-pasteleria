const STORAGE_KEY = 'svgp-data-v1';

const initialData = {
  users: [
    { id: 1, username: 'admin', email: 'admin@svpg.local', password: 'admin123', role: 'admin', name: 'Ana Martínez' },
    { id: 2, username: 'caja', email: 'caja@svpg.local', password: 'caja123', role: 'cashier', name: 'Luis Gómez' },
    { id: 3, username: 'horno', email: 'horno@svpg.local', password: 'horno123', role: 'baker', name: 'María Flores' },
  ],
  products: [
    { id: 1, name: 'Tarta de frutos rojos', category: 'Tartas', price: 38, stock: 8, recipe: 'Harina 250 g, mantequilla 120 g, frutos rojos 200 g', active: true },
    { id: 2, name: 'Croissant de mantequilla', category: 'Bollería', price: 8, stock: 24, recipe: 'Harina 100 g, mantequilla 35 g, levadura 4 g', active: true },
    { id: 3, name: 'Cheesecake de maracuyá', category: 'Porciones', price: 16, stock: 12, recipe: 'Queso crema 120 g, galleta 45 g, maracuyá 30 g', active: true },
    { id: 4, name: 'Pan de chocolate', category: 'Bollería', price: 10, stock: 0, recipe: 'Harina 90 g, chocolate 25 g, mantequilla 20 g', active: true },
  ],
  orders: [
    { id: 1, customer: 'Camila Rojas', phone: '70012345', product: 'Tarta de frutos rojos', quantity: 1, total: 76, deposit: 30, deliveryDate: '2026-12-04', status: 'En Producción', notes: 'Decoración floral' },
    { id: 2, customer: 'Diego Pérez', phone: '70067890', product: 'Cheesecake de maracuyá', quantity: 1, total: 48, deposit: 0, deliveryDate: '2026-12-05', status: 'Pendiente', notes: '' },
  ],
  inventory: [
    { id: 1, name: 'Harina de trigo', unit: 'kg', quantity: 18, minimum: 5, expiry: '2027-01-15' },
    { id: 2, name: 'Mantequilla', unit: 'kg', quantity: 2.4, minimum: 3, expiry: '2026-12-06' },
    { id: 3, name: 'Chocolate cobertura', unit: 'kg', quantity: 4, minimum: 2, expiry: '2027-03-20' },
    { id: 4, name: 'Frutos rojos', unit: 'kg', quantity: 1.2, minimum: 2, expiry: '2026-12-03' },
  ],
  waste: [],
  sales: [
    { id: 1, date: '2026-11-26', total: 428, items: 28, payment: 'Tarjeta' },
    { id: 2, date: '2026-11-27', total: 516, items: 34, payment: 'Efectivo' },
    { id: 3, date: '2026-11-28', total: 382, items: 25, payment: 'QR' },
    { id: 4, date: '2026-11-29', total: 624, items: 41, payment: 'Efectivo' },
    { id: 5, date: '2026-11-30', total: 574, items: 37, payment: 'Tarjeta' },
    { id: 6, date: '2026-12-01', total: 690, items: 46, payment: 'QR' },
    { id: 7, date: '2026-12-02', total: 732, items: 49, payment: 'Efectivo' },
  ],
  logs: [
    { id: 1, user: 'admin', ip: '192.168.1.12', event: 'ingreso', browser: 'Chrome / Windows', date: '2026-12-02 08:14' },
    { id: 2, user: 'caja', ip: '192.168.1.18', event: 'ingreso', browser: 'Safari / iOS', date: '2026-12-02 08:22' },
    { id: 3, user: 'horno', ip: '192.168.1.21', event: 'salida', browser: 'Firefox / Linux', date: '2026-12-01 17:05' },
  ],
  settings: { business: 'Dulce Trigo', currency: 'Bs', categories: 'Tartas, Bollería, Porciones', doughs: 'Hojaldre, Quebrada, Brioche', fillings: 'Crema pastelera, Ganache, Frutos rojos' },
};

export function getInitialData() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return { ...initialData, ...JSON.parse(stored) };
  } catch (error) {
    console.error('No se pudieron leer los datos locales de SVGP.', error);
  }
  return initialData;
}

export function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('No se pudieron guardar los datos locales de SVGP.', error);
  }
}
