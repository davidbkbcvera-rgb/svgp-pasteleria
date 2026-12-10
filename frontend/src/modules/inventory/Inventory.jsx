import { useState } from "react";
import { FaPlus, FaTriangleExclamation } from "react-icons/fa6";
import PageHeading from "../../components/ui/PageHeading";
import {
  actualizarInventarioAPI,
  crearInventarioAPI,
  crearMermaAPI,
} from "../../services/api";

const inputClass =
  "mt-1.5 w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm outline-none focus:border-emerald-700 focus:ring-4 focus:ring-emerald-700/10";
const daysUntil = (date) =>
  Math.ceil((new Date(`${date}T23:59:59`).getTime() - Date.now()) / 86_400_000);
const dateToday = new Date().toISOString().slice(0, 10);

const emptyNewForm = {
  name: "",
  unit: "kg",
  quantity: "",
  minimum: "",
  expiry: dateToday,
};

export default function Inventory({ data, recargarDatos }) {
  // Estados para registrar merma
  const [itemId, setItemId] = useState("");
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Estados para nuevo insumo
  const [newOpen, setNewOpen] = useState(false);
  const [newForm, setNewForm] = useState(emptyNewForm);
  const [newError, setNewError] = useState("");
  const [savingNew, setSavingNew] = useState(false);

  // Estados para reabastecer / aumentar existencia
  const [restockItem, setRestockItem] = useState(null);
  const [addQty, setAddQty] = useState("");
  const [editMin, setEditMin] = useState("");
  const [editExpiry, setEditExpiry] = useState("");
  const [restockError, setRestockError] = useState("");
  const [savingRestock, setSavingRestock] = useState(false);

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

  const handleCreateInsumo = async (event) => {
    event.preventDefault();
    setNewError("");
    const quantity = Number(newForm.quantity);
    const minimum = Number(newForm.minimum);

    if (!newForm.name.trim() || !newForm.unit.trim() || !newForm.expiry) {
      return setNewError("Completa todos los campos obligatorios.");
    }
    if (!Number.isFinite(quantity) || quantity < 0 || !Number.isFinite(minimum) || minimum < 0) {
      return setNewError("La cantidad y el mínimo deben ser números iguales o mayores a cero.");
    }

    setSavingNew(true);
    try {
      await crearInventarioAPI({
        name: newForm.name.trim(),
        unit: newForm.unit.trim(),
        quantity,
        minimum,
        expiry: newForm.expiry,
      });
      await recargarDatos();
      setNewForm(emptyNewForm);
      setNewOpen(false);
    } catch (err) {
      setNewError(err?.response?.data?.error || "No se pudo guardar el insumo.");
    } finally {
      setSavingNew(false);
    }
  };

  const openRestockModal = (item) => {
    setRestockItem(item);
    setAddQty("");
    setEditMin(String(item.minimum));
    setEditExpiry(item.expiry || dateToday);
    setRestockError("");
  };

  const handleRestock = async (event) => {
    event.preventDefault();
    setRestockError("");
    const extra = Number(addQty || 0);
    const minimum = Number(editMin);

    if (!Number.isFinite(extra) || extra < 0 || !Number.isFinite(minimum) || minimum < 0) {
      return setRestockError("Ingresa valores numéricos válidos.");
    }
    if (extra === 0 && minimum === Number(restockItem.minimum) && editExpiry === restockItem.expiry) {
      return setRestockError("Ingresa una cantidad a aumentar o actualiza un dato.");
    }

    setSavingRestock(true);
    try {
      const nuevaCantidad = Number((Number(restockItem.quantity) + extra).toFixed(2));
      await actualizarInventarioAPI(restockItem.id, {
        quantity: nuevaCantidad,
        minimum,
        expiry: editExpiry,
      });
      await recargarDatos();
      setRestockItem(null);
    } catch (err) {
      setRestockError("No se pudo actualizar la existencia.");
      console.error(err);
    } finally {
      setSavingRestock(false);
    }
  };

  return (
    <>
      <PageHeading
        title="Inventario y mermas"
        description="Controla existencias, niveles mínimos, caducidades y pérdidas diarias."
        action={
          <button
            onClick={() => {
              setNewError("");
              setNewOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#174e40] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#103b30]"
          >
            <FaPlus size={12} /> Nuevo insumo
          </button>
        }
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
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead>
              <tr className="border-y border-stone-100 text-[10px] uppercase tracking-wider text-stone-400">
                <th className="px-3 py-3">Insumo</th>
                <th className="px-3 py-3">Existencia</th>
                <th className="px-3 py-3">Mínimo</th>
                <th className="px-3 py-3">Caducidad</th>
                <th className="px-3 py-3">Estado</th>
                <th className="px-3 py-3 text-right">Acciones</th>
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
                    <td className="px-3 py-4 text-right">
                      <button
                        onClick={() => openRestockModal(item)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-800/20 bg-emerald-50/70 px-3 py-1.5 text-xs font-semibold text-emerald-900 transition hover:bg-emerald-100"
                      >
                        <FaPlus size={10} /> Reabastecer
                      </button>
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

      {/* Modal para añadir nuevo insumo */}
      {newOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-stone-950/40 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setNewOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-semibold text-stone-900">
                  Registrar nuevo insumo
                </h2>
                <p className="mt-1 text-xs text-stone-500">
                  Añade materia prima al inventario del obrador.
                </p>
              </div>
              <button
                onClick={() => setNewOpen(false)}
                className="text-sm text-stone-400 hover:text-stone-800"
              >
                Cerrar
              </button>
            </div>
            {newError && (
              <p role="alert" className="mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
                {newError}
              </p>
            )}
            <form onSubmit={handleCreateInsumo} className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="text-xs font-medium text-stone-600 sm:col-span-2">
                Nombre del insumo
                <input
                  required
                  className={inputClass}
                  value={newForm.name}
                  onChange={(e) => setNewForm({ ...newForm, name: e.target.value })}
                  placeholder="Ej. Azúcar glass, Crema de leche, Huevos..."
                />
              </label>
              <label className="text-xs font-medium text-stone-600">
                Cantidad inicial
                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  className={inputClass}
                  value={newForm.quantity}
                  onChange={(e) => setNewForm({ ...newForm, quantity: e.target.value })}
                />
              </label>
              <label className="text-xs font-medium text-stone-600">
                Unidad de medida
                <select
                  className={inputClass}
                  value={newForm.unit}
                  onChange={(e) => setNewForm({ ...newForm, unit: e.target.value })}
                >
                  <option value="kg">Kilogramos (kg)</option>
                  <option value="g">Gramos (g)</option>
                  <option value="L">Litros (L)</option>
                  <option value="ml">Mililitros (ml)</option>
                  <option value="un.">Unidades (un.)</option>
                </select>
              </label>
              <label className="text-xs font-medium text-stone-600">
                Stock mínimo (alerta)
                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  className={inputClass}
                  value={newForm.minimum}
                  onChange={(e) => setNewForm({ ...newForm, minimum: e.target.value })}
                />
              </label>
              <label className="text-xs font-medium text-stone-600">
                Fecha de caducidad
                <input
                  required
                  type="date"
                  className={inputClass}
                  value={newForm.expiry}
                  onChange={(e) => setNewForm({ ...newForm, expiry: e.target.value })}
                />
              </label>
              <button
                disabled={savingNew}
                className="rounded-xl bg-[#174e40] px-4 py-3 text-sm font-semibold text-white hover:bg-[#103b30] disabled:opacity-50 sm:col-span-2"
              >
                {savingNew ? "Guardando..." : "Guardar insumo"}
              </button>
            </form>
          </section>
        </div>
      )}

      {/* Modal para reabastecer / aumentar stock de un insumo existente */}
      {restockItem && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-stone-950/40 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setRestockItem(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-semibold text-stone-900">
                  Reabastecer {restockItem.name}
                </h2>
                <p className="mt-1 text-xs text-stone-500">
                  Existencia actual:{" "}
                  <strong className="text-stone-700">
                    {restockItem.quantity} {restockItem.unit}
                  </strong>
                </p>
              </div>
              <button
                onClick={() => setRestockItem(null)}
                className="text-sm text-stone-400 hover:text-stone-800"
              >
                Cerrar
              </button>
            </div>
            {restockError && (
              <p role="alert" className="mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
                {restockError}
              </p>
            )}
            <form onSubmit={handleRestock} className="mt-5 space-y-4">
              <label className="block text-xs font-medium text-stone-600">
                Cantidad a aumentar ({restockItem.unit})
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className={inputClass}
                  value={addQty}
                  onChange={(e) => setAddQty(e.target.value)}
                  placeholder="Ej. 5"
                  autoFocus
                />
              </label>
              {Number(addQty) > 0 && (
                <div className="rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-900">
                  Nueva existencia total:{" "}
                  <strong>
                    {(Number(restockItem.quantity) + Number(addQty)).toFixed(2)}{" "}
                    {restockItem.unit}
                  </strong>
                </div>
              )}
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-xs font-medium text-stone-600">
                  Stock mínimo ({restockItem.unit})
                  <input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    className={inputClass}
                    value={editMin}
                    onChange={(e) => setEditMin(e.target.value)}
                  />
                </label>
                <label className="text-xs font-medium text-stone-600">
                  Nueva caducidad
                  <input
                    required
                    type="date"
                    className={inputClass}
                    value={editExpiry}
                    onChange={(e) => setEditExpiry(e.target.value)}
                  />
                </label>
              </div>
              <button
                disabled={savingRestock}
                className="w-full rounded-xl bg-[#174e40] px-4 py-3 text-sm font-semibold text-white hover:bg-[#103b30] disabled:opacity-50"
              >
                {savingRestock ? "Actualizando..." : "Actualizar existencia"}
              </button>
            </form>
          </section>
        </div>
      )}
    </>
  );
}