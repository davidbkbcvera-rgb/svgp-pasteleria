import { useEffect, useState } from "react";
import { FaCheck } from "react-icons/fa6";
import PageHeading from "../../components/ui/PageHeading";
import { actualizarConfiguracionAPI } from "../../services/api";

export default function Settings({ data, recargarDatos }) {
  const [form, setForm] = useState(data.settings);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setForm(data.settings);
  }, [data.settings]);

  const update = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setSaved(false);
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!form.business.trim() || !form.currency.trim()) return;
    setLoading(true);
    try {
      await actualizarConfiguracionAPI(form);
      await recargarDatos();
      setSaved(true);
    } catch (err) {
      console.error("Error al actualizar configuración:", err);
    } finally {
      setLoading(false);
    }
  };

  const textareas = [
    ["categories", "Categorías de productos"],
    ["doughs", "Masas disponibles"],
    ["fillings", "Rellenos disponibles"],
  ];

  return (
    <>
      <PageHeading
        title="Configuración"
        description="Personaliza el negocio y las opciones de producción utilizadas en el día a día."
      />
      <form
        onSubmit={submit}
        className="max-w-3xl rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm sm:p-7"
      >
        <h2 className="font-semibold text-stone-900">Datos del negocio</h2>
        <p className="mt-1 text-xs text-stone-500">
          Esta información se guarda directamente en la base de datos MySQL.
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="text-xs font-medium text-stone-600">
            Nombre comercial
            <input
              required
              minLength="2"
              value={form.business}
              onChange={(event) => update("business", event.target.value)}
              className="mt-1.5 w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm outline-none focus:border-emerald-700"
            />
          </label>
          <label className="text-xs font-medium text-stone-600">
            Moneda
            <input
              required
              value={form.currency}
              onChange={(event) => update("currency", event.target.value)}
              className="mt-1.5 w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm outline-none focus:border-emerald-700"
            />
          </label>
          {textareas.map(([key, label]) => (
            <label
              key={key}
              className="text-xs font-medium text-stone-600 sm:col-span-2"
            >
              {label}
              <textarea
                rows="2"
                value={form[key]}
                onChange={(event) => update(key, event.target.value)}
                className="mt-1.5 w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm outline-none focus:border-emerald-700"
              />
              <span className="mt-1 block font-normal text-stone-400">
                Separa cada opción con una coma.
              </span>
            </label>
          ))}
        </div>
        <div className="mt-6 flex items-center gap-3">
          <button
            disabled={loading}
            className="rounded-xl bg-[#174e40] px-5 py-3 text-sm font-semibold text-white hover:bg-[#103b30] disabled:opacity-50"
          >
            {loading ? "Guardando..." : "Guardar configuración"}
          </button>
          {saved && (
            <span
              role="status"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-800"
            >
              <FaCheck /> Guardado en MySQL
            </span>
          )}
        </div>
      </form>
    </>
  );
}