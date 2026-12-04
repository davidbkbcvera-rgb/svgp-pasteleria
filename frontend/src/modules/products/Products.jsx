import { useMemo, useState } from 'react';
import { FaBoxOpen, FaPencil, FaPlus, FaRotateLeft, FaTrashCan } from 'react-icons/fa6';
import PageHeading from '../../components/ui/PageHeading';
import {
  actualizarProductoAPI,
  crearProductoAPI,
  eliminarProductoAPI
} from '../../services/api';

const emptyForm = { name: '', category: '', price: '', stock: '', recipe: '' };
const fieldClass = 'mt-1.5 w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-700 focus:ring-4 focus:ring-emerald-700/10';

export default function Products({ data, recargarDatos }) {
  const [filter, setFilter] = useState('active');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const products = useMemo(
    () =>
      data.products.filter(
        (product) =>
          Boolean(product.active) === (filter === 'active') &&
          `${product.name} ${product.category}`.toLowerCase().includes(query.toLowerCase())
      ),
    [data.products, filter, query]
  );

  const openForm = (product) => {
    setEditing(product?.id ?? null);
    setForm(
      product
        ? {
            name: product.name,
            category: product.category,
            price: product.price,
            stock: product.stock,
            recipe: product.recipe || ''
          }
        : { ...emptyForm }
    );
    setError('');
    setFormOpen(true);
  };

  const closeForm = () => {
    setEditing(null);
    setForm({ ...emptyForm });
    setFormOpen(false);
  };

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    const price = Number(form.price);
    const stock = Number(form.stock);

    if (!form.name.trim() || !form.category.trim() || !form.recipe.trim()) {
      return setError('Completa el nombre, la categoría y la receta.');
    }
    if (!Number.isFinite(price) || price <= 0 || !Number.isInteger(stock) || stock < 0) {
      return setError('El precio debe ser positivo y el stock un entero igual o mayor a cero.');
    }

    setLoading(true);
    try {
      if (editing) {
        await actualizarProductoAPI(editing, { ...form, price, stock });
      } else {
        await crearProductoAPI({ ...form, price, stock, active: true });
      }
      await recargarDatos();
      closeForm();
    } catch (err) {
      setError(err?.response?.data?.error || 'Error al guardar el producto en la base de datos.');
    } finally {
      setLoading(false);
    }
  };

  const toggleActive = async (product) => {
    try {
      if (product.active) {
        // Eliminación lógica en el backend (cambia active a false)
        await eliminarProductoAPI(product.id);
      } else {
        // Restaurar producto
        await actualizarProductoAPI(product.id, {
          name: product.name,
          price: product.price,
          active: true
        });
      }
      await recargarDatos();
    } catch (err) {
      console.error('Error al cambiar el estado del producto:', err);
    }
  };

  return (
    <>
      <PageHeading
        title="Catálogo y recetas"
        description="Administra productos de vitrina, porciones y su ficha técnica por unidad."
        action={
          <button
            onClick={() => openForm()}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#174e40] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#103b30]"
          >
            <FaPlus size={12} /> Nuevo producto
          </button>
        }
      />
      <section className="rounded-2xl border border-stone-200/80 bg-white p-4 shadow-sm sm:p-5">
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex rounded-xl bg-stone-100 p-1">
            {[
              ['active', 'Activos'],
              ['inactive', 'Inactivos']
            ].map(([value, label]) => (
              <button
                key={value}
                onClick={() => setFilter(value)}
                className={`rounded-lg px-3 py-2 text-xs font-medium ${
                  filter === value ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-500'
                }`}
              >
                {label}{' '}
                <span className="ml-1 text-[10px]">
                  {data.products.filter((item) => Boolean(item.active) === (value === 'active')).length}
                </span>
              </button>
            ))}
          </div>
          <input
            aria-label="Buscar producto"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar en catálogo..."
            className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-700 sm:max-w-xs"
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead>
              <tr className="border-y border-stone-100 text-[10px] uppercase tracking-wider text-stone-400">
                <th className="px-3 py-3 font-semibold">Producto</th>
                <th className="px-3 py-3 font-semibold">Categoría</th>
                <th className="px-3 py-3 font-semibold">Precio</th>
                <th className="px-3 py-3 font-semibold">Stock</th>
                <th className="px-3 py-3 font-semibold">Receta / unidad</th>
                <th className="px-3 py-3 text-right font-semibold">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {products.map((product) => (
                <tr key={product.id} className="align-top">
                  <td className="px-3 py-4 font-medium text-stone-800">{product.name}</td>
                  <td className="px-3 py-4 text-stone-500">{product.category}</td>
                  <td className="px-3 py-4 font-medium text-stone-700">Bs {Number(product.price).toFixed(2)}</td>
                  <td className="px-3 py-4 text-stone-600">{product.stock} un.</td>
                  <td className="max-w-[260px] px-3 py-4 text-xs leading-5 text-stone-500">{product.recipe}</td>
                  <td className="px-3 py-4">
                    <div className="flex justify-end gap-1">
                      <button
                        title="Editar"
                        onClick={() => openForm(product)}
                        className="rounded-lg p-2 text-stone-500 hover:bg-stone-100 hover:text-emerald-800"
                      >
                        <FaPencil size={13} />
                      </button>
                      <button
                        title={product.active ? 'Eliminar lógicamente' : 'Restaurar'}
                        onClick={() => toggleActive(product)}
                        className="rounded-lg p-2 text-stone-500 hover:bg-stone-100 hover:text-rose-700"
                      >
                        {product.active ? <FaTrashCan size={13} /> : <FaRotateLeft size={13} />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {products.length === 0 && (
          <div className="py-14 text-center">
            <FaBoxOpen className="mx-auto text-2xl text-stone-300" />
            <p className="mt-3 text-sm text-stone-500">No hay productos en esta vista.</p>
          </div>
        )}
      </section>

      {formOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-stone-950/40 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeForm();
          }}
        >
          <section role="dialog" aria-modal="true" className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-semibold text-stone-900">{editing ? 'Editar producto' : 'Nuevo producto'}</h2>
                <p className="mt-1 text-xs text-stone-500">Completa los datos de venta y la ficha técnica.</p>
              </div>
              <button onClick={closeForm} className="text-sm text-stone-400 hover:text-stone-800">
                Cerrar
              </button>
            </div>
            {error && (
              <p role="alert" className="mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
                {error}
              </p>
            )}
            <form onSubmit={submit} className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="text-xs font-medium text-stone-600">
                Nombre
                <input
                  className={fieldClass}
                  required
                  minLength="2"
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                />
              </label>
              <label className="text-xs font-medium text-stone-600">
                Categoría
                <input
                  className={fieldClass}
                  required
                  value={form.category}
                  onChange={(event) => setForm({ ...form, category: event.target.value })}
                  placeholder="Tartas, Bollería..."
                />
              </label>
              <label className="text-xs font-medium text-stone-600">
                Precio (Bs)
                <input
                  className={fieldClass}
                  type="number"
                  min="0.01"
                  step="0.01"
                  required
                  value={form.price}
                  onChange={(event) => setForm({ ...form, price: event.target.value })}
                />
              </label>
              <label className="text-xs font-medium text-stone-600">
                Stock inicial
                <input
                  className={fieldClass}
                  type="number"
                  min="0"
                  step="1"
                  required
                  value={form.stock}
                  onChange={(event) => setForm({ ...form, stock: event.target.value })}
                />
              </label>
              <label className="text-xs font-medium text-stone-600 sm:col-span-2">
                Ingredientes por unidad
                <textarea
                  className={`${fieldClass} resize-y`}
                  rows="3"
                  required
                  value={form.recipe}
                  onChange={(event) => setForm({ ...form, recipe: event.target.value })}
                  placeholder="Harina 100 g, mantequilla 30 g..."
                />
              </label>
              <button
                disabled={loading}
                className="rounded-xl bg-[#174e40] px-4 py-3 text-sm font-semibold text-white hover:bg-[#103b30] disabled:opacity-50 sm:col-span-2"
              >
                {loading ? 'Guardando...' : editing ? 'Guardar cambios' : 'Crear producto'}
              </button>
            </form>
          </section>
        </div>
      )}
    </>
  );
}