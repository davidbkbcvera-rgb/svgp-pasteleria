import { FaBars, FaBell, FaChevronDown } from "react-icons/fa6";

const roleName = {
  admin: "Administrador",
  cashier: "Cajero",
  baker: "Pastelero",
};

export default function Topbar({ user, setIsOpen }) {
  const today = new Date().toLocaleDateString("es-BO", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  return (
    <header className="fixed left-0 right-0 top-0 z-30 flex h-[68px] items-center justify-between border-b border-stone-200 bg-white/95 px-4 backdrop-blur sm:px-7 lg:left-[270px]">
      <div className="flex items-center gap-3">
        <button
          aria-label="Abrir menú"
          onClick={() => setIsOpen(true)}
          className="rounded-lg p-2 text-stone-600 hover:bg-stone-100 lg:hidden"
        >
          <FaBars />
        </button>
        <div>
          <p className="text-xs capitalize text-stone-500">{today}</p>
          <p className="text-sm font-semibold text-stone-800">
            Tu obrador, en orden
          </p>
        </div>
      </div>
      <div className="flex items-center gap-3 sm:gap-5">
        <button
          aria-label="Notificaciones"
          className="relative rounded-xl p-2.5 text-stone-500 hover:bg-stone-100"
        >
          <FaBell size={15} />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-amber-500" />
        </button>
        <div className="h-8 w-px bg-stone-200" />
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-sm font-semibold text-emerald-900">
            {user.name
              .split(" ")
              .map((part) => part[0])
              .slice(0, 2)
              .join("")
              .toUpperCase()}
          </div>
          <div className="hidden sm:block">
            <p className="text-xs font-semibold text-stone-800">{user.name}</p>
            <p className="text-[10px] text-stone-500">{roleName[user.role]}</p>
          </div>
          <FaChevronDown className="hidden text-[10px] text-stone-400 sm:block" />
        </div>
      </div>
    </header>
  );
}
