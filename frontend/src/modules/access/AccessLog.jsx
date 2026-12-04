import {
  FaArrowRightFromBracket,
  FaArrowRightToBracket,
} from "react-icons/fa6";
import PageHeading from "../../components/ui/PageHeading";

export default function AccessLog({ data }) {
  return (
    <>
      <PageHeading
        title="Log de accesos"
        description="Auditoría de ingresos y salidas de usuarios registrada desde el servidor Node.js."
      />
      <section className="rounded-2xl border border-stone-200/80 bg-white p-4 shadow-sm sm:p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-stone-900">
              Actividad de usuarios
            </h2>
            <p className="mt-1 text-xs text-stone-500">
              {data.logs.length} eventos registrados
            </p>
          </div>
          <span className="rounded-lg bg-emerald-50 px-2.5 py-1.5 text-[10px] font-medium text-emerald-800">
            Conectado a MySQL
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead>
              <tr className="border-y border-stone-100 text-[10px] uppercase tracking-wider text-stone-400">
                <th className="px-3 py-3">Usuario</th>
                <th className="px-3 py-3">IP</th>
                <th className="px-3 py-3">Evento</th>
                <th className="px-3 py-3">Navegador</th>
                <th className="px-3 py-3">Fecha y hora</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {data.logs.map((log) => (
                <tr key={log.id}>
                  <td className="px-3 py-4 font-medium text-stone-800">
                    {log.user}
                  </td>
                  <td className="px-3 py-4 font-mono text-xs text-stone-600">
                    {log.ip}
                  </td>
                  <td className="px-3 py-4">
                    <span
                      className={`inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-[10px] font-medium ${
                        log.event === "ingreso"
                          ? "bg-emerald-50 text-emerald-800"
                          : "bg-stone-100 text-stone-600"
                      }`}
                    >
                      {log.event === "ingreso" ? (
                        <FaArrowRightToBracket />
                      ) : (
                        <FaArrowRightFromBracket />
                      )}
                      {log.event}
                    </span>
                  </td>
                  <td className="px-3 py-4 text-stone-600">{log.browser}</td>
                  <td className="px-3 py-4 text-stone-500">{log.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}