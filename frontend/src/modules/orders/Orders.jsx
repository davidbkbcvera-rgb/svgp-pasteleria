import { useState } from 'react';
import { FaPlus } from 'react-icons/fa6';
import PageHeading from '../../components/ui/PageHeading';
import { actualizarPedidoAPI, crearPedidoAPI } from '../../services/api';

const statuses = ['Pendiente', 'En Producción', 'Listo', 'Entregado'];
const dateToday = new Date().toISOString().slice(0, 10);
const input = 'mt-1.5 w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm outline-none focus:border-emerald-700 focus:ring-4 focus:ring-emerald-700/10';

export default function Orders({ data, recargarDatos }) {
  const [formOpen, setFormOpen] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    customer: '',
    phone: '',
    product: '',
    quantity: '1',
    total: '',
    deposit: '0',
    deliveryDate: '',
    notes: ''
  });

  const createOrder = async (event) => {
    event.preventDefault();
    setError('');
    const quantity = Number(form.quantity);
    const total = Number(form.total);
    const deposit = Number(form.deposit);

    if (!form.customer.trim() || !form.phone.trim() || !form.product || !form.deliveryDate) {
      return setError('Completa los campos obligatorios.');
    }
    if (
      !Number.isInteger(quantity) ||
      quantity <= 0 ||
      !Number.isFinite(total) ||
      total <= 0 ||
      !Number.isFinite(deposit) ||
      deposit < 0 ||
      deposit > total
    ) {
      return setError('Verifica la cantidad y que el abono esté entre cero y el total.');
    }
    if (form.deliveryDate < dateToday) {
      return setError('La fecha de entrega no puede ser anterior a hoy.');
    }

    setLoading(true);
    try {
      await crearPedidoAPI({ ...form, quantity, total, deposit, status: 'Pendiente' });
      await recargarDatos();
      setForm({
        customer: '',
        phone: '',
        product: '',
        quantity: '1',
        total: '',
        deposit: '0',
        deliveryDate: '',
        notes: ''
      });
      setFormOpen(false);
    } catch (err) {
      setError('No se pudo guardar el pedido en MySQL.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await actualizarPedidoAPI(id, { status });
      await recargarDatos();
    } catch (err) {
      console.error('Error al actualizar estado del pedido:', err);
    }
  };

  return (
    <>
      <PageHeading
        title="Pedidos personalizados"
        description="Registra encargos, abonos y fechas de entrega; sigue cada pedido hasta su entrega."
        action={
          <button
            onClick={() => {
              setError('');
              setFormOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-[#174e40] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#103b30]"
          >
            <FaPlus size={12} /> Nuevo pedido
          </button>
        }
      />
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {statuses.map((status, index) => (
          <div key={status} className="rounded-2xl border border-stone-200/80 bg-white p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-stone-600">{status}</p>
              <span
                className={`h-2 w-2 rounded-full ${
                  ['bg-amber-400', 'bg-sky-500', 'bg-emerald-500', 'bg-stone-300'][index]
                }`}
              />
            </div>
            <p className="mt-2 text-2xl font-semibold text-stone-900">
              {data.orders.filter((order) => order.status === status).length}
            </p>
            <p className="mt-1 text-[10px] text-stone-400">pedidos</p>
          </div>
        ))}
      </section>

      <section className="mt-5 space-y-3">
        {data.orders.map((order) => (
          <article key={order.id} className="rounded-2xl border border-stone-200/80 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-semibold text-stone-900">{order.customer}</h2>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[10px] font-medium ${
                      order.status === 'Entregado'
                        ? 'bg-stone-100 text-stone-600'
                        : order.status === 'Listo'
                        ? 'bg-emerald-50 text-emerald-800'
                        : 'bg-amber-50 text-amber-800'
                    }`}
                  >
                    {order.status}
                  </span>
                </div>
                <p className="mt-1.5 text-sm text-stone-600">
                  {order.product} · {order.quantity} unidad(es)
                </p>
                <p className="mt-2 text-xs text-stone-500">
                  Entrega: {new Date(`${order.deliveryDate}T12:00:00`).toLocaleDateString('es')} · Tel. {order.phone}
                </p>
                {order.notes && <p className="mt-1 text-xs text-stone-400">{order.notes}</p>}
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm lg:min-w-[220px]">
                <div>
                  <p className="text-[10px] text-stone-400">Total</p>
                  <p className="mt-1 font-semibold text-stone-800">Bs {Number(order.total).toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-[10px] text-stone-400">Abono / saldo</p>
                  <p className="mt-1 font-semibold text-stone-800">
                    Bs {Number(order.deposit).toFixed(2)} / {Number(order.total - order.deposit).toFixed(2)}
                  </p>
                </div>
                <label className="col-span-2 text-[10px] font-medium text-stone-500">
                  Actualizar estado
                  <select
                    value={order.status}
                    onChange={(event) => updateStatus(order.id, event.target.value)}
                    className="mt-1 block w-full rounded-lg border border-stone-200 bg-white px-2.5 py-2 text-xs text-stone-700 outline-none"
                  >
                    {statuses.map((status) => (
                      <option key={status}>{status}</option>
                    ))}
                  </select>
                </label>
              </div>
            </div>
          </article>
        ))}
        {data.orders.length === 0 && (
          <p className="rounded-2xl bg-white py-12 text-center text-sm text-stone-500">
            Todavía no hay pedidos registrados.
          </p>
        )}
      </section>

      {formOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-stone-950/40 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setFormOpen(false);
          }}
        >
          <section role="dialog" aria-modal="true" className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6">
            <h2 className="text-lg font-semibold text-stone-900">Registrar encargo</h2>
            <p className="mt-1 text-xs text-stone-500">Agrega los datos del cliente y el acuerdo de entrega.</p>
            {error && (
              <p role="alert" className="mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
                {error}
              </p>
            )}
            <form onSubmit={createOrder} className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="text-xs font-medium text-stone-600">
                Cliente
                <input
                  required
                  className={input}
                  value={form.customer}
                  onChange={(event) => setForm({ ...form, customer: event.target.value })}
                />
              </label>
              <label className="text-xs font-medium text-stone-600">
                Teléfono
                <input
                  required
                  type="tel"
                  className={input}
                  value={form.phone}
                  onChange={(event) => setForm({ ...form, phone: event.target.value })}
                />
              </label>
              <label className="text-xs font-medium text-stone-600">
                Producto
                <select
                  required
                  className={input}
                  value={form.product}
                  onChange={(event) => setForm({ ...form, product: event.target.value })}
                >
                  <option value="">Selecciona un producto</option>
                  {data.products
                    .filter((item) => item.active)
                    .map((item) => (
                      <option key={item.id}>{item.name}</option>
                    ))}
                </select>
              </label>
              <label className="text-xs font-medium text-stone-600">
                Cantidad
                <input
                  required
                  type="number"
                  min="1"
                  step="1"
                  className={input}
                  value={form.quantity}
                  onChange={(event) => setForm({ ...form, quantity: event.target.value })}
                />
              </label>
              <label className="text-xs font-medium text-stone-600">
                Total acordado (Bs)
                <input
                  required
                  type="number"
                  min="0.01"
                  step="0.01"
                  className={input}
                  value={form.total}
                  onChange={(event) => setForm({ ...form, total: event.target.value })}
                />
              </label>
              <label className="text-xs font-medium text-stone-600">
                Abono (Bs)
                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  className={input}
                  value={form.deposit}
                  onChange={(event) => setForm({ ...form, deposit: event.target.value })}
                />
              </label>
              <label className="text-xs font-medium text-stone-600">
                Fecha de entrega
                <input
                  required
                  type="date"
                  min={dateToday}
                  className={input}
                  value={form.deliveryDate}
                  onChange={(event) => setForm({ ...form, deliveryDate: event.target.value })}
                />
              </label>
              <label className="text-xs font-medium text-stone-600">
                Notas
                <textarea
                  rows="2"
                  className={input}
                  value={form.notes}
                  onChange={(event) => setForm({ ...form, notes: event.target.value })}
                />
              </label>
              <button
                disabled={loading}
                className="rounded-xl bg-[#174e40] px-4 py-3 text-sm font-semibold text-white hover:bg-[#103b30] disabled:opacity-50"
              >
                {loading ? 'Guardando...' : 'Guardar pedido'}
              </button>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-xl border border-stone-200 px-4 py-3 text-sm font-medium text-stone-600 hover:bg-stone-50"
              >
                Cancelar
              </button>
            </form>
          </section>
        </div>
      )}
    </>
  );
}