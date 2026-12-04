import { createElement } from "react";
import { Bar } from "react-chartjs-2";
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  LinearScale,
  Tooltip,
} from "chart.js";
import {
  FaArrowTrendUp,
  FaBoxesStacked,
  FaClipboardCheck,
  FaMoneyBillWave,
} from "react-icons/fa6";
import PageHeading from "../../components/ui/PageHeading";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip);

const money = (value) =>
  `Bs ${Number(value).toLocaleString("es-BO", { maximumFractionDigits: 2 })}`;

export default function Dashboard({ data }) {
  const revenue = data.sales.reduce((sum, sale) => sum + Number(sale.total), 0);
  const openOrders = data.orders.filter(
    (order) => order.status !== "Entregado",
  ).length;
  const lowStock = data.inventory.filter(
    (item) => Number(item.quantity) <= Number(item.minimum),
  ).length;
  const chartData = {
    labels: data.sales
      .slice(-7)
      .map((sale) =>
        new Date(`${sale.date}T12:00:00`).toLocaleDateString("es", {
          weekday: "short",
        }),
      ),
    datasets: [
      {
        label: "Ventas",
        data: data.sales.slice(-7).map((sale) => sale.total),
        backgroundColor: "#357b5f",
        borderRadius: 7,
        maxBarThickness: 32,
      },
    ],
  };
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { callbacks: { label: (context) => money(context.raw) } },
    },
    scales: {
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: { color: "#78716c" },
      },
      y: {
        grid: { color: "#f0eeea" },
        border: { display: false },
        ticks: { color: "#a8a29e", callback: (value) => `Bs ${value}` },
      },
    },
  };
  const stats = [
    {
      label: "Ventas registradas",
      value: money(revenue),
      note: "Acumulado de la semana",
      icon: FaMoneyBillWave,
      tone: "bg-emerald-50 text-emerald-800",
    },
    {
      label: "Pedidos abiertos",
      value: openOrders,
      note: "Encargos por completar",
      icon: FaClipboardCheck,
      tone: "bg-amber-50 text-amber-800",
    },
    {
      label: "Alertas de insumos",
      value: lowStock,
      note: "Bajo mínimo o por vencer",
      icon: FaBoxesStacked,
      tone: "bg-rose-50 text-rose-700",
    },
    {
      label: "Ventas del día",
      value: money(data.sales.at(-1)?.total || 0),
      note: "Último registro diario",
      icon: FaArrowTrendUp,
      tone: "bg-sky-50 text-sky-800",
    },
  ];

  return (
    <>
      <PageHeading
        title="Buenos días, equipo"
        description="Aquí tienes un vistazo rápido de la actividad de tu pastelería."
      />
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, note, icon, tone }) => (
          <article
            key={label}
            className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm shadow-stone-900/[.02]"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-stone-500">{label}</p>
                <p className="mt-2 text-2xl font-semibold tracking-tight text-stone-900">
                  {value}
                </p>
              </div>
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone}`}
              >
                {createElement(icon, { size: 16 })}
              </div>
            </div>
            <p className="mt-3 text-[11px] text-stone-400">{note}</p>
          </article>
        ))}
      </section>
      <section className="mt-5 grid gap-5 xl:grid-cols-[1.55fr_1fr]">
        <article className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="font-semibold text-stone-900">Ritmo de ventas</h2>
              <p className="mt-1 text-xs text-stone-500">
                Ingresos registrados durante los últimos días
              </p>
            </div>
            <span className="rounded-lg bg-emerald-50 px-2.5 py-1.5 text-[10px] font-semibold text-emerald-800">
              Última semana
            </span>
          </div>
          <div className="mt-5 h-[260px]">
            <Bar data={chartData} options={chartOptions} />
          </div>
        </article>
        <article className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="font-semibold text-stone-900">
                Próximos encargos
              </h2>
              <p className="mt-1 text-xs text-stone-500">
                Pedidos que requieren seguimiento
              </p>
            </div>
            <span className="text-xs font-medium text-emerald-800">
              {openOrders} pendientes
            </span>
          </div>
          <div className="mt-4 divide-y divide-stone-100">
            {data.orders
              .filter((order) => order.status !== "Entregado")
              .slice(0, 4)
              .map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between gap-3 py-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-stone-800">
                      {order.customer}
                    </p>
                    <p className="mt-1 truncate text-xs text-stone-500">
                      {order.product} · {order.quantity} un.
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-xs font-medium text-stone-700">
                      {new Date(
                        `${order.deliveryDate}T12:00:00`,
                      ).toLocaleDateString("es", {
                        day: "numeric",
                        month: "short",
                      })}
                    </p>
                    <p className="mt-1 text-[10px] text-amber-700">
                      {order.status}
                    </p>
                  </div>
                </div>
              ))}
            {openOrders === 0 && (
              <p className="py-8 text-center text-sm text-stone-500">
                No hay pedidos abiertos.
              </p>
            )}
          </div>
        </article>
      </section>
      <section className="mt-5 rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-stone-900">
              Estado de la vitrina
            </h2>
            <p className="mt-1 text-xs text-stone-500">
              Productos disponibles para venta
            </p>
          </div>
          <span className="text-xs text-stone-500">
            {data.products.filter((item) => item.active).length} referencias
            activas
          </span>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {data.products
            .filter((item) => item.active)
            .map((product) => (
              <div
                key={product.id}
                className="flex items-center justify-between rounded-xl bg-[#faf9f6] p-3.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-stone-800">
                    {product.name}
                  </p>
                  <p className="mt-1 text-[11px] text-stone-500">
                    {product.category}
                  </p>
                </div>
                <div className="ml-3 text-right">
                  <p className="text-sm font-semibold text-stone-800">
                    {product.stock}
                  </p>
                  <p className="text-[10px] text-stone-400">en vitrina</p>
                </div>
              </div>
            ))}
        </div>
      </section>
    </>
  );
}
