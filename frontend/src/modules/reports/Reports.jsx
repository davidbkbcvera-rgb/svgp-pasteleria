import PageHeading from "../../components/ui/PageHeading";

const money = (amount) =>
  `Bs ${Number(amount).toLocaleString("es-BO", { minimumFractionDigits: 2 })}`;

export default function Reports({ data }) {
  const total = data.sales.reduce((sum, sale) => sum + Number(sale.total), 0);
  const units = data.sales.reduce((sum, sale) => sum + Number(sale.items), 0);
  const average = data.sales.length ? total / data.sales.length : 0;
  return (
    <>
      <div className="print:hidden">
        <PageHeading
          title="Reportes de ventas"
          description="Resumen de ventas y actividad comercial. Descarga una copia con la función de impresión del navegador."
          action={
            <button
              onClick={() => window.print()}
              className="rounded-xl bg-[#174e40] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#103b30]"
            >
              Imprimir / Guardar PDF
            </button>
          }
        />
      </div>
      <section className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-sm print:border-0 print:shadow-none">
        <div className="mb-6 border-b border-stone-100 pb-5">
          <p className="text-[10px] font-semibold tracking-[.18em] text-emerald-800">
            DULCE TRIGO · SVGP
          </p>
          <h2 className="mt-2 text-xl font-semibold text-stone-900">
            Reporte de ventas
          </h2>
          <p className="mt-1 text-xs text-stone-500">
            Generado el {new Date().toLocaleString("es-BO")}
          </p>
        </div>
        <div className="mb-7 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-[#f7f5ef] p-4">
            <p className="text-xs text-stone-500">Ventas acumuladas</p>
            <p className="mt-2 text-xl font-semibold text-stone-900">
              {money(total)}
            </p>
          </div>
          <div className="rounded-xl bg-[#f7f5ef] p-4">
            <p className="text-xs text-stone-500">Unidades vendidas</p>
            <p className="mt-2 text-xl font-semibold text-stone-900">{units}</p>
          </div>
          <div className="rounded-xl bg-[#f7f5ef] p-4">
            <p className="text-xs text-stone-500">Promedio por registro</p>
            <p className="mt-2 text-xl font-semibold text-stone-900">
              {money(average)}
            </p>
          </div>
        </div>
        <h3 className="mb-3 text-sm font-semibold text-stone-800">
          Detalle de ventas registradas
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[500px] text-left text-sm">
            <thead>
              <tr className="border-y border-stone-100 text-[10px] uppercase tracking-wider text-stone-400">
                <th className="px-3 py-3">Fecha</th>
                <th className="px-3 py-3">Unidades</th>
                <th className="px-3 py-3">Método de pago</th>
                <th className="px-3 py-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {[...data.sales].reverse().map((sale) => (
                <tr key={sale.id}>
                  <td className="px-3 py-3.5 text-stone-600">
                    {new Date(`${sale.date}T12:00:00`).toLocaleDateString("es")}
                  </td>
                  <td className="px-3 py-3.5 text-stone-600">{sale.items}</td>
                  <td className="px-3 py-3.5 text-stone-600">{sale.payment}</td>
                  <td className="px-3 py-3.5 text-right font-medium text-stone-800">
                    {money(sale.total)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-stone-200">
                <td
                  colSpan="3"
                  className="px-3 py-4 text-sm font-semibold text-stone-800"
                >
                  Total reportado
                </td>
                <td className="px-3 py-4 text-right text-sm font-bold text-stone-900">
                  {money(total)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    </>
  );
}
