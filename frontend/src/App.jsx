import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import AuthScreen from './components/auth/AuthScreen';
import Sidebar from './components/layout/Sidebar';
import Topbar from './components/layout/Topbar';
import { getAllowedRoutes } from './components/layout/navigation';
import Dashboard from './modules/dashboard/Dashboard';
import Inventory from './modules/inventory/Inventory';
import Orders from './modules/orders/Orders';
import POS from './modules/pos/POS';
import Products from './modules/products/Products';
import Reports from './modules/reports/Reports';
import AccessLog from './modules/access/AccessLog';
import Settings from './modules/settings/Settings';
import {
  cargarDatosBD,
  loginAPI,
  logoutAPI,
  olvidePasswordAPI,
  registrarUsuarioAPI,
  restablecerPasswordAPI
} from './services/api';

const emptyData = {
  products: [],
  orders: [],
  inventory: [],
  waste: [],
  sales: [],
  logs: [],
  settings: {
    business: 'Dulce Trigo',
    currency: 'Bs',
    categories: 'Tartas, Bollería, Porciones',
    doughs: 'Hojaldre, Quebrada, Brioche',
    fillings: 'Crema pastelera, Ganache, Frutos rojos'
  }
};

function Workspace({ user, data, setData, recargarDatos, onLogout }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const allowed = getAllowedRoutes(user.role);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!allowed.includes(location.pathname)) navigate('/dashboard', { replace: true });
  }, [allowed, location.pathname, navigate]);

  return (
    <div className="min-h-screen bg-[#f7f5ef]">
      <Sidebar user={user} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} onLogout={onLogout} />
      <Topbar user={user} setIsOpen={setSidebarOpen} />
      <main className="min-h-screen px-4 pb-10 pt-[92px] sm:px-7 lg:ml-[270px] lg:px-9">
        <div className="mx-auto max-w-[1440px]">
          <Routes>
            <Route path="/dashboard" element={<Dashboard data={data} />} />
            <Route path="/pos" element={<POS data={data} setData={setData} recargarDatos={recargarDatos} />} />
            <Route path="/products" element={<Products data={data} setData={setData} recargarDatos={recargarDatos} />} />
            <Route path="/orders" element={<Orders data={data} setData={setData} recargarDatos={recargarDatos} />} />
            <Route path="/inventory" element={<Inventory data={data} setData={setData} recargarDatos={recargarDatos} />} />
            <Route path="/reports" element={<Reports data={data} />} />
            <Route path="/access" element={<AccessLog data={data} />} />
            <Route path="/settings" element={<Settings data={data} setData={setData} recargarDatos={recargarDatos} />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}

export default function App() {
  const [data, setData] = useState(emptyData);
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('svgp-session-v1'));
    } catch {
      return null;
    }
  });

  const recargarDatos = async () => {
    try {
      const datosServidor = await cargarDatosBD();
      setData(datosServidor);
    } catch (error) {
      console.error('Error al cargar datos desde MySQL:', error);
    }
  };

  useEffect(() => {
    recargarDatos();
  }, []);

  const login = async (username, password, selectedRole) => {
    const respuesta = await loginAPI(username, password);
    if (respuesta.user.role !== selectedRole) {
      throw new Error('El rol seleccionado no coincide con el usuario.');
    }
    const activeUser = {
      id: respuesta.user.id,
      username: respuesta.user.username,
      name: respuesta.user.name,
      role: respuesta.user.role
    };
    setUser(activeUser);
    localStorage.setItem('svgp-session-v1', JSON.stringify(activeUser));
    localStorage.setItem('svgp-token-v1', respuesta.token);
    await recargarDatos();
  };

  const logout = async () => {
    if (user) {
      try {
        await logoutAPI(user.username);
        await recargarDatos();
      } catch (error) {
        console.error('Error al registrar salida:', error);
      }
    }
    setUser(null);
    localStorage.removeItem('svgp-session-v1');
    localStorage.removeItem('svgp-token-v1');
  };

  const register = async (account) => {
    await registrarUsuarioAPI(account);
  };

  const requestResetCode = async (identifier) => {
    return await olvidePasswordAPI(identifier);
  };

  const confirmResetPassword = async (identifier, code, newPassword) => {
    await restablecerPasswordAPI(identifier, code, newPassword);
  };

  return (
    <BrowserRouter>
      {user ? (
        <Workspace
          user={user}
          data={data}
          setData={setData}
          recargarDatos={recargarDatos}
          onLogout={logout}
        />
      ) : (
        <AuthScreen
          onLogin={login}
          onRegister={register}
          onRequestCode={requestResetCode}
          onResetPassword={confirmResetPassword}
        />
      )}
    </BrowserRouter>
  );
}