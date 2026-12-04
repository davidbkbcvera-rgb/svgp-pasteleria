export const menuItems = [
  { path: '/dashboard', label: 'Resumen', icon: 'chart', roles: ['admin', 'cashier', 'baker'] },
  { path: '/pos', label: 'Punto de venta', icon: 'receipt', roles: ['admin', 'cashier'] },
  { path: '/products', label: 'Catálogo y recetas', icon: 'cookie', roles: ['admin', 'cashier', 'baker'] },
  { path: '/orders', label: 'Pedidos', icon: 'orders', roles: ['admin', 'cashier', 'baker'] },
  { path: '/inventory', label: 'Inventario y mermas', icon: 'inventory', roles: ['admin', 'baker'] },
  { path: '/reports', label: 'Reportes', icon: 'chart', roles: ['admin', 'cashier'] },
  { path: '/access', label: 'Log de accesos', icon: 'users', roles: ['admin'] },
  { path: '/settings', label: 'Configuración', icon: 'settings', roles: ['admin'] },
];

export function getAllowedRoutes(role) {
  return menuItems.filter((item) => item.roles.includes(role)).map((item) => item.path);
}
