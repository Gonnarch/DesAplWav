'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle, CheckCircle2, Coins, Layers, Loader2, Package, Pencil, Plus, Search, Tag, Trash2, TrendingUp, X, XCircle,
} from 'lucide-react';
import { ApiResponse, Category, Product } from '@/types/product';
import { API_URL, formatPrice } from '@/lib/api';
import { authHeaders } from '@/lib/session';
import ProductImage from '@/components/ProductImage';

type Toast = { id: number; type: 'success' | 'error'; text: string };
const emptyForm = { nombre: '', precio: '', descripcion: '', imageUrl: '', categoryId: '' };

export default function AdminPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [toDelete, setToDelete] = useState<Product | null>(null);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(0);

  const notify = (type: Toast['type'], text: string) => {
    const id = ++toastId.current;
    setToasts((t) => [...t, { id, type, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  };

  const loadData = useCallback(async () => {
    const [p, c] = await Promise.all([
      fetch(`${API_URL}/products`).then((r) => r.json() as Promise<ApiResponse<Product[]>>),
      fetch(`${API_URL}/categories`).then((r) => r.json() as Promise<ApiResponse<Category[]>>),
    ]);
    return { products: p.success ? p.data : [], categories: c.success ? c.data : [] };
  }, []);

  const refresh = async () => {
    try {
      const data = await loadData();
      setProducts(data.products);
      setCategories(data.categories);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  useEffect(() => {
    let ignore = false;
    loadData()
      .then((data) => {
        if (ignore) return;
        setProducts(data.products);
        setCategories(data.categories);
      })
      .catch((error) => console.error('Error:', error))
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [loadData]);

  const stats = useMemo(() => {
    const total = products.reduce((acc, p) => acc + Number(p.precio), 0);
    return [
      { label: 'Productos', value: products.length, icon: Package, color: 'from-indigo-500 to-violet-500' },
      { label: 'Categorías', value: categories.length, icon: Layers, color: 'from-fuchsia-500 to-pink-500' },
      { label: 'Valor del catálogo', value: formatPrice(total), icon: Coins, color: 'from-amber-500 to-orange-500' },
      { label: 'Precio promedio', value: formatPrice(products.length ? total / products.length : 0), icon: TrendingUp, color: 'from-emerald-500 to-teal-500' },
    ];
  }, [products, categories]);

  const visible = products.filter(
    (p) =>
      p.nombre.toLowerCase().includes(search.toLowerCase()) &&
      (!filterCat || String(p.categoryId) === filterCat)
  );

  const openCreate = () => {
    setEditingId(null);
    setFormData(emptyForm);
    setPanelOpen(true);
  };

  const handleEdit = (product: Product) => {
    setEditingId(product.id);
    setFormData({
      nombre: product.nombre,
      precio: String(product.precio),
      descripcion: product.descripcion || '',
      imageUrl: product.imageUrl || '',
      categoryId: product.categoryId ? String(product.categoryId) : '',
    });
    setPanelOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const url = editingId ? `${API_URL}/products/${editingId}` : `${API_URL}/products`;
    const method = editingId ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: authHeaders(),
        body: JSON.stringify({
          ...formData,
          precio: parseFloat(formData.precio),
          categoryId: formData.categoryId ? Number(formData.categoryId) : null,
        }),
      });
      const data: ApiResponse<Product> = await res.json();
      if (data.success) {
        notify('success', editingId ? 'Producto actualizado' : 'Producto creado');
        setPanelOpen(false);
        refresh();
      } else {
        notify('error', data.message);
      }
    } catch {
      notify('error', 'No se pudo conectar con el servidor');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    try {
      const res = await fetch(`${API_URL}/products/${toDelete.id}`, { method: 'DELETE', headers: authHeaders() });
      const data: ApiResponse<null> = await res.json();
      if (data.success) {
        notify('success', `"${toDelete.nombre}" eliminado`);
        refresh();
      } else notify('error', data.message);
    } catch {
      notify('error', 'No se pudo conectar con el servidor');
    } finally {
      setToDelete(null);
    }
  };

  const addCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategory.trim()) return;
    const res = await fetch(`${API_URL}/categories`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ nombre: newCategory.trim() }),
    });
    const data: ApiResponse<Category> = await res.json();
    if (data.success) {
      notify('success', 'Categoría creada');
      setNewCategory('');
      refresh();
    } else notify('error', data.message);
  };

  const removeCategory = async (c: Category) => {
    const res = await fetch(`${API_URL}/categories/${c.id}`, { method: 'DELETE', headers: authHeaders() });
    const data: ApiResponse<null> = await res.json();
    if (data.success) {
      notify('success', `Categoría "${c.nombre}" eliminada`);
      refresh();
    } else notify('error', data.message);
  };

  const input =
    'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100';

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-indigo-600">Panel de administración</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">Gestión de productos</h1>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 font-semibold text-white shadow-lg shadow-indigo-200 transition-all hover:-translate-y-0.5"
        >
          <Plus className="h-4 w-4" /> Nuevo producto
        </button>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, color }, i) => (
          <div key={label} style={{ animationDelay: `${i * 70}ms` }} className="animate-fade-up rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${color} text-white shadow-md`}>
              <Icon className="h-5 w-5" />
            </div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">{label}</p>
            <p className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">{loading ? '—' : value}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_300px]">
        {/* Tabla */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar por nombre..." className={`${input} pl-9`} />
            </div>
            <select value={filterCat} onChange={(e) => setFilterCat(e.target.value)} className={`${input} sm:w-48`}>
              <option value="">Todas las categorías</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.nombre}</option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-2 p-12 text-slate-500">
              <Loader2 className="h-5 w-5 animate-spin text-indigo-500" /> Cargando productos...
            </div>
          ) : visible.length === 0 ? (
            <p className="p-12 text-center text-slate-500">No hay productos registrados</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Producto</th>
                    <th className="px-4 py-3">Categoría</th>
                    <th className="px-4 py-3">Precio</th>
                    <th className="px-4 py-3 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visible.map((product) => (
                    <tr key={product.id} className="transition-colors hover:bg-indigo-50/40">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <ProductImage src={product.imageUrl} alt={product.nombre} className="h-11 w-11 shrink-0 rounded-lg" />
                          <div>
                            <p className="font-semibold text-slate-900">{product.nombre}</p>
                            <p className="text-xs text-slate-400">ID {product.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {product.category ? (
                          <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">{product.category.nombre}</span>
                        ) : (
                          <span className="text-xs text-slate-400">Sin categoría</span>
                        )}
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-900">{formatPrice(product.precio)}</td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <button onClick={() => handleEdit(product)} className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-indigo-100 hover:text-indigo-700" aria-label="Editar">
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button onClick={() => setToDelete(product)} className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-rose-100 hover:text-rose-600" aria-label="Eliminar">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Categorías */}
        <div className="h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="flex items-center gap-2 font-semibold text-slate-900">
            <Tag className="h-4 w-4 text-indigo-600" /> Categorías
          </h2>
          <form onSubmit={addCategory} className="mt-4 flex gap-2">
            <input value={newCategory} onChange={(e) => setNewCategory(e.target.value)} placeholder="Nueva categoría" className={input} />
            <button className="rounded-xl bg-slate-900 px-3 text-white hover:bg-slate-700" aria-label="Agregar categoría">
              <Plus className="h-4 w-4" />
            </button>
          </form>
          <ul className="mt-4 space-y-2">
            {categories.map((c) => (
              <li key={c.id} className="group flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-sm">
                <span className="font-medium text-slate-700">{c.nombre}</span>
                <span className="flex items-center gap-2">
                  <span className="rounded-full bg-white px-2 py-0.5 text-xs text-slate-500 ring-1 ring-slate-200">{c.totalProductos ?? 0}</span>
                  <button onClick={() => removeCategory(c)} className="text-slate-300 opacity-0 transition group-hover:opacity-100 hover:text-rose-600" aria-label={`Eliminar ${c.nombre}`}>
                    <X className="h-4 w-4" />
                  </button>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Panel lateral: crear / editar */}
      {panelOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setPanelOpen(false)} />
          <form onSubmit={handleSubmit} className="relative flex h-full w-full max-w-md flex-col overflow-y-auto bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <h2 className="text-lg font-semibold text-slate-900">{editingId ? 'Editar producto' : 'Nuevo producto'}</h2>
              <button type="button" onClick={() => setPanelOpen(false)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 space-y-4 p-6">
              <ProductImage src={formData.imageUrl} alt="Vista previa" className="aspect-video w-full rounded-xl" />
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Nombre</label>
                <input value={formData.nombre} onChange={(e) => setFormData({ ...formData, nombre: e.target.value })} className={input} required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Precio (S/)</label>
                  <input type="number" step="0.01" min="0" value={formData.precio} onChange={(e) => setFormData({ ...formData, precio: e.target.value })} className={input} required />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Categoría</label>
                  <select value={formData.categoryId} onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })} className={input}>
                    <option value="">Sin categoría</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.nombre}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">URL de la imagen</label>
                <input type="url" placeholder="https://..." value={formData.imageUrl} onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })} className={input} />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Descripción</label>
                <textarea rows={4} value={formData.descripcion} onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })} className={input} />
              </div>
            </div>
            <div className="flex gap-3 border-t border-slate-100 p-6">
              <button type="button" onClick={() => setPanelOpen(false)} className="flex-1 rounded-xl bg-slate-100 py-2.5 font-semibold text-slate-700 hover:bg-slate-200">
                Cancelar
              </button>
              <button type="submit" disabled={saving} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-2.5 font-semibold text-white disabled:opacity-60">
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                {editingId ? 'Actualizar' : 'Crear'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Confirmación de eliminación */}
      {toDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setToDelete(null)} />
          <div className="animate-fade-up relative w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-2xl">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-600">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-slate-900">¿Eliminar producto?</h3>
            <p className="mt-1 text-sm text-slate-500">“{toDelete.nombre}” se eliminará de forma permanente.</p>
            <div className="mt-6 flex gap-3">
              <button onClick={() => setToDelete(null)} className="flex-1 rounded-xl bg-slate-100 py-2.5 font-semibold text-slate-700 hover:bg-slate-200">Cancelar</button>
              <button onClick={confirmDelete} className="flex-1 rounded-xl bg-rose-600 py-2.5 font-semibold text-white hover:bg-rose-700">Eliminar</button>
            </div>
          </div>
        </div>
      )}

      {/* Notificaciones */}
      <div className="fixed bottom-5 right-5 z-[60] space-y-2">
        {toasts.map((t) => (
          <div key={t.id} className="animate-fade-up flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm text-white shadow-xl">
            {t.type === 'success' ? <CheckCircle2 className="h-4 w-4 text-emerald-400" /> : <XCircle className="h-4 w-4 text-rose-400" />}
            {t.text}
          </div>
        ))}
      </div>
    </div>
  );
}
