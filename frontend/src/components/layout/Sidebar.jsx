import { createElement } from "react";
import { NavLink } from "react-router-dom";
import {
  FaBoxesStacked,
  FaChartLine,
  FaClipboardList,
  FaCookieBite,
  FaGear,
  FaReceipt,
  FaUsers,
} from "react-icons/fa6";
import { menuItems } from "./navigation";

const icons = {
  chart: FaChartLine,
  receipt: FaReceipt,
  cookie: FaCookieBite,
  orders: FaClipboardList,
  inventory: FaBoxesStacked,
  users: FaUsers,
  settings: FaGear,
};

export default function Sidebar({ user, isOpen, onClose, onLogout }) {
  return (
    <>
      {isOpen && (
        <button
          aria-label="Cerrar menú"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-stone-950/40 lg:hidden"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col border-r border-stone-200 bg-white transition-transform duration-200 lg:translate-x-0 overflow-y-auto ${isOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex h-[76px] items-center gap-3 border-b border-stone-100 px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#174e40] text-amber-100">
            <FaCookieBite size={18} />
          </div>
          <div>
            <p className="font-semibold text-stone-900">Dulce Trigo</p>
            <p className="text-[11px] text-stone-500">Gestión de pastelería</p>
          </div>
        </div>
        <div className="px-5 pb-2 pt-6 text-[10px] font-semibold uppercase tracking-[.16em] text-stone-400">
          Espacio de trabajo
        </div>
        <nav className="flex-1 space-y-1 px-3">
          {menuItems
            .filter((item) => item.roles.includes(user.role))
            .map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition ${isActive ? "bg-[#174e40] text-white shadow-sm" : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"}`
                }
              >
                {createElement(icons[item.icon], {
                  className: "shrink-0",
                  size: 16,
                })}
                <span>{item.label}</span>
              </NavLink>
            ))}
        </nav>
        <div className="m-4 rounded-2xl bg-[#f7f5ef] p-4">
          <p className="text-xs font-semibold text-stone-800">Turno de hoy</p>
          <p className="mt-1 text-[11px] leading-5 text-stone-500">
            Mantén al día la vitrina, producción y encargos.
          </p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-stone-200">
            <div className="h-full w-2/3 rounded-full bg-emerald-700" />
          </div>
          <p className="mt-1.5 text-[10px] text-stone-500">
            Jornada en progreso
          </p>
        </div>
        <div className="border-t border-stone-100 p-3">
          <button
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-stone-600 transition hover:bg-rose-50 hover:text-rose-700"
          >
            <FaUsers className="text-stone-400" size={15} />
            Cerrar sesión
          </button>
        </div>
      </aside>
    </>
  );
}
