import { useMemo, useState } from 'react';
import { FaCheck, FaMinus, FaPlus, FaTrashCan } from 'react-icons/fa6';
import PageHeading from '../../components/ui/PageHeading';
import { crearVentaAPI } from '../../services/api';

export default function POS({ data, recargarDatos }) {
  const [cart, setCart] = useState({});
  const [payment, setPayment] = useState('Efectivo');
  const [received, setReceived] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const products = data.products.filter((product) => product.active && product.stock > 0);
  const cartItems = useMemo(
    () =>
      Object.entries(cart)
        .map(([id, quantity]) => ({
          product: data.products.find((item) => item.id === Number(id)),
          quantity
        }))
        .filter((item) => item.product),
    [cart, data.products]
  );

  const total = cartItems.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0);
  const change = Math.max(0, Number(received || 0) - total);

  const add = (product, amount) => {
    setCart((current) => {
      const quantity = (current[product.id] || 0) + amount;
      if (quantity <= 0) {
        const next = { ...current };
        delete next[product.id];
        return next;
      }
      if (quantity > product.stock) return current;
      return { ...current, [product.id]: quantity };
    });
  };

  const checkout = async () => {
    setMessage('');
    if (!cartItems.length) return setMessage('Agrega al menos un producto al carrito.');
    const cashAmount = Number(received);
    if (payment === 'Efectivo' && (!Number.isFinite(cashAmount) || cashAmount < total)) {
      return setMessage('El monto recibido no cubre el total de la venta.');
    }

    setLoading(true);
    try {
      const cartArray = cartItems.map((item) => ({
        id: item.product.id,
        qty: item.quantity
      }));

      await crearVentaAPI({
        date: new Date().toISOString().slice(0, 10),
        total,
        items: cartItems.reduce((sum, item) => sum + item.quantity, 0),
        payment,
        cart: cartArray
      });

      await recargarDatos();
      setCart({});
      setReceived('');
      setMessage(
        payment === 'Efectivo'
          ? `Venta registrada correctamente. Cambio entregado: Bs ${change.toFixed(2)}.`
          : 'Venta registrada correctamente.'
      );
    } catch (err) {
      setMessage('Error al registrar la venta en el servidor.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PageHeading
        title="Punto de venta"
        description="Arma el carrito de mostrador, registra el pago y calcula el cambio."
      />
      <div className="grid items-start gap-5 xl:grid-cols-[1.4fr_.8fr]">
        <section>
          <h2 className="mb-3 text-sm font-semibold text-stone-700">Productos disponibles</h2>
          <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
            {products.map((product) => (
              <button
                key={product.id}
                onClick={() => add(product, 1)}
                className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-700/40 hover:shadow-md"
              >
                {product.image ? (
                  <div className="relative h-32 w-full bg-stone-100">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute right-2.5 top-2.5 rounded-lg bg-white/90 px-2 py-1 text-[10px] font-medium text-stone-700 shadow-sm backdrop-blur-sm">
                      {product.stock} disponibles
                    </span>
                  </div>
                ) : (
                  <div className="flex items-start justify-between gap-3 px-4 pt-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-800">
                      <FaPlus size={13} />
                    </div>
                    <span className="rounded-lg bg-stone-100 px-2 py-1 text-[10px] text-stone-500">
                      {product.stock} disponibles
                    </span>
                  </div>
                )}
                <div className="p-4">
                  <p className="text-sm font-semibold text-stone-800">{product.name}</p>
                  <p className="mt-1 text-xs text-stone-500">{product.category}</p>
                  <p className="mt-3 text-sm font-semibold text-emerald-900">Bs {Number(product.price).toFixed(2)}</p>
                </div>
              </button>
            ))}
          </div>
          {products.length === 0 && (
            <p className="rounded-xl bg-white p-8 text-center text-sm text-stone-500">
              No hay productos con stock para vender.
            </p>
          )}
        </section>

        <section className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-stone-900">Venta actual</h2>
              <p className="mt-1 text-xs text-stone-500">Detalle del carrito</p>
            </div>
            <span className="rounded-full bg-stone-100 px-2.5 py-1 text-[10px] text-stone-600">
              {cartItems.reduce((sum, item) => sum + item.quantity, 0)} artículos
            </span>
          </div>
          <div className="mt-4 min-h-32 divide-y divide-stone-100">
            {cartItems.map(({ product, quantity }) => (
              <div key={product.id} className="flex items-center justify-between gap-3 py-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  {product.image && (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-9 w-9 shrink-0 rounded-lg object-cover"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-stone-800">{product.name}</p>
                    <p className="mt-0.5 text-xs text-stone-500">Bs {Number(product.price).toFixed(2)} c/u</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    aria-label={`Quitar una unidad de ${product.name}`}
                    onClick={() => add(product, -1)}
                    className="rounded-md border border-stone-200 p-1.5 text-stone-500"
                  >
                    <FaMinus size={9} />
                  </button>
                  <span className="w-4 text-center text-xs">{quantity}</span>
                  <button
                    aria-label={`Agregar una unidad de ${product.name}`}
                    onClick={() => add(product, 1)}
                    className="rounded-md border border-stone-200 p-1.5 text-stone-500"
                  >
                    <FaPlus size={9} />
                  </button>
                  <button
                    aria-label={`Quitar ${product.name} del carrito`}
                    onClick={() =>
                      setCart((current) => {
                        const next = { ...current };
                        delete next[product.id];
                        return next;
                      })
                    }
                    className="ml-1 p-1.5 text-rose-500"
                  >
                    <FaTrashCan size={11} />
                  </button>
                </div>
              </div>
            ))}
            {!cartItems.length && (
              <div className="py-10 text-center text-sm text-stone-400">
                Selecciona productos para comenzar.
              </div>
            )}
          </div>
          <div className="mt-3 border-t border-stone-100 pt-4">
            <div className="flex justify-between text-sm text-stone-500">
              <span>Subtotal</span>
              <span>Bs {total.toFixed(2)}</span>
            </div>
            <div className="mt-2 flex justify-between text-lg font-semibold text-stone-900">
              <span>Total</span>
              <span>Bs {total.toFixed(2)}</span>
            </div>
            <label className="mt-4 block text-xs font-medium text-stone-600">
              Método de pago
              <select
                value={payment}
                onChange={(event) => setPayment(event.target.value)}
                className="mt-1.5 w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm outline-none"
              >
                <option>Efectivo</option>
                <option>Tarjeta</option>
                <option>QR</option>
              </select>
            </label>
            {payment === 'Efectivo' && (
              <>
                <label className="mt-3 block text-xs font-medium text-stone-600">
                  Monto recibido (Bs)
                  <input
                    type="number"
                    min={total}
                    step="0.01"
                    value={received}
                    onChange={(event) => setReceived(event.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm outline-none focus:border-emerald-700"
                  />
                </label>
                <div className="mt-2 flex justify-between rounded-xl bg-emerald-50 px-3 py-2.5 text-xs">
                  <span className="text-emerald-900">Cambio</span>
                  <strong className="text-emerald-900">Bs {change.toFixed(2)}</strong>
                </div>
              </>
            )}
            {message && (
              <p
                role="status"
                className={`mt-3 rounded-lg px-3 py-2 text-xs ${
                  message.startsWith('Venta') ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-700'
                }`}
              >
                {message}
              </p>
            )}
            <button
              disabled={loading}
              onClick={checkout}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#174e40] px-4 py-3 text-sm font-semibold text-white hover:bg-[#103b30] disabled:opacity-50"
            >
              <FaCheck size={12} /> {loading ? 'Procesando...' : 'Cobrar venta'}
            </button>
          </div>
        </section>
      </div>
    </>
  );
}