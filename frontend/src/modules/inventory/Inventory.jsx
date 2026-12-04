import { useState } from "react";
import { FaTriangleExclamation } from "react-icons/fa6";
import PageHeading from "../../components/ui/PageHeading";
import { crearMermaAPI } from "../../services/api";

const inputClass =
  "mt-1.5 w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm outline-none focus:border-emerald-700";
const daysUntil = (date) =>
  Math.ceil((new Date(`${date}T23:59:59`).getTime() - Date.now()) / 86_400_000);

export default function Inventory({ data, recargarDatos }) {
  const [itemId, setItemId] = useState("");
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const registerWaste = async (event) => {
    event.preventDefault();
    setMessage("");
    const item = data.inventory.find(
      (ingredient) => ingredient.id === Number(itemId)
    );
    const quantity = Number(amount);

    if (
      !item ||
      !Number.isFinite(quantity) ||
      quantity <= 0 ||
      quantity > item.quantity ||
      !reason.trim()
    ) {
      return setMessage(
        "Selecciona un insumo, una cantidad positiva disponible y el motivo de la merma."
      );
    }

    setLoading(true);
    try {
      await crearMermaAPI({
        itemId: item.id,
        name: `${item.name} (${item.unit})`,
        quantity,
        reason: reason.trim(),
        date: new Date().toLocaleString("es-BO"),
      });
      await recargarDatos();
      setItemId("");
      setAmount("");
      setReason("");
      setMessage("Merma registrada en MySQL y existencia actualizada.");
    } catch (err) {
      setMessage("Error al registrar la merma en el servidor.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PageHeading
        title="Inventario y mermas"
        description="Controla existencias, niveles mínimos, caducidades y pérdidas diarias."
      />
      <section className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Insumos registrados", value: data.inventory.length },
          {
            label: "Bajo nivel mínimo",
            value: data.inventory.filter(
              (item) => Number(item.quantity) <= Number(item.minimum)
            ).length,
          },
          {
            label: "Por vencer en 7 días",
            value: data.inventory.filter(
              (item) =>
                daysUntil(item.expiry) >= 0 && daysUntil(item.expiry) <= 7
            ).length,
          },
        ].map((stat) => (
          <article
            key={stat.label}
            className="rounded-2xl border border-stone-200/80 bg-white p-4"
          >
            <p className="text-xs text-stone-500">{stat.label}</p>
            <p className="mt-2 text-2xl font-semibold text-stone-900">
              {stat.value}
            </p>
          </article>
        ))}
      </section>
      <section className="mt-5 rounded-2xl border border-stone-200/80 bg-white p-4 shadow-sm sm:p-5">
        <h2 className="font-semibold text-stone-900">Existencias de insumos</h2>
        <p className="mt-1 text-xs text-stone-500">
          Alertas visuales por stock mínimo o fecha de caducidad.
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead>
              <tr className="border-y border-stone-100 text-[10px] uppercase tracking-wider text-stone-400">
                <th className="px-3 py-3">Insumo</th>
                <th className="px-3 py-3">Existencia</th>
                <th className="px-3 py-3">Mínimo</th>
                <th className="px-3 py-3">Caducidad</th>
                <th className="px-3 py-3">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {data.inventory.map((item) => {
                const low = Number(item.quantity) <= Number(item.minimum);
                const expiry = daysUntil(item.expiry);
                const expiring = expiry >= 0 && expiry <= 7;
                return (
                  <tr key={item.id}>
                    <td className="px-3 py-4 font-medium text-stone-800">
                      {item.name}
                    </td>
                    <td
                      className={`px-3 py-4 font-semibold ${
                        low ? "text-rose-700" : "text-stone-700"
                      }`}
                    >
                      {item.quantity} {item.unit}
                    </td>
                    <td className="px-3 py-4 text-stone-500">
                      {item.minimum} {item.unit}
                    </td>
                    <td className="px-3 py-4 text-stone-600">
                      {new Date(`${item.expiry}T12:00:00`).toLocaleDateString(
                        "es"
                      )}
                    </td>
                    <td className="px-3 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-medium ${
                          low || expiring
                            ? "bg-amber-50 text-amber-800"
                            : "bg-emerald-50 text-emerald-800"
                        }`}
                      >
                        {(low || expiring) && (
                          <FaTriangleExclamation size={10} />
                        )}
                        {low
                          ? "Stock bajo"
                          : expiring
                          ? "Por vencer"
                          : "En orden"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
      <section className="mt-5 grid gap-5 lg:grid-cols-[.8fr_1.2fr]">
        <form
          onSubmit={registerWaste}
          className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm"
        >
          <h2 className="font-semibold text-stone-900">
            Registrar merma diaria
          </h2>
          <p className="mt-1 text-xs text-stone-500">
            La cantidad se descontará de la existencia.
          </p>
          <label className="mt-4 block text-xs font-medium text-stone-600">
            Insumo
            <select
              required
              className={inputClass}
              value={itemId}
              onChange={(event) => setItemId(event.target.value)}
            >
              <option value="">Selecciona un insumo</option>
              {data.inventory.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} ({item.quantity} {item.unit})
                </option>
              ))}
            </select>
          </label>
          <label className="mt-3 block text-xs font-medium text-stone-600">
            Cantidad
            <input
              required
              type="number"
              min="0.01"
              step="0.01"
              className={inputClass}
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
            />
          </label>
          <label className="mt-3 block text-xs font-medium text-stone-600">
            Motivo
            <input
              required
              minLength="3"
              className={inputClass}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="Caducidad, daño, sobrante..."
            />
          </label>
          {message && (
            <p
              role="status"
              className={`mt-3 text-xs ${
                message.startsWith("Merma")
                  ? "text-emerald-800"
                  : "text-rose-700"
              }`}
            >
              {message}
            </p>
          )}
          <button
            disabled={loading}
            className="mt-4 w-full rounded-xl bg-[#174e40] px-4 py-3 text-sm font-semibold text-white hover:bg-[#103b30] disabled:opacity-50"
          >
            {loading ? "Guardando..." : "Guardar merma"}
          </button>
        </form>
        <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-stone-900">Registro de mermas</h2>
          <div className="mt-4 divide-y divide-stone-100">
            {data.waste.slice(0, 8).map((waste) => (
              <div
                key={waste.id}
                className="flex items-center justify-between gap-3 py-3"
              >
                <div>
                  <p className="text-sm font-medium text-stone-800">
                    {waste.name}
                  </p>
                  <p className="mt-1 text-xs text-stone-500">
                    {waste.reason} · {waste.date}
                  </p>
                </div>
                <p className="shrink-0 text-sm font-semibold text-rose-700">
                  −{waste.quantity}
                </p>
              </div>
            ))}
            {!data.waste.length && (
              <p className="py-10 text-center text-sm text-stone-500">
                Todavía no hay mermas registradas.
              </p>
            )}
          </div>
        </div>
      </section>
    </>
  );
}