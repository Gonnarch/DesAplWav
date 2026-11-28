'use client';

import { useEffect, useState, useTransition } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Loader2, Search, X } from 'lucide-react';
import { Category } from '@/types/product';

export default function CatalogFilters({ categories, total }: { categories: Category[]; total: number }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const active = searchParams.get('category') ?? '';
  const [query, setQuery] = useState(searchParams.get('q') ?? '');

  const update = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    params.delete('denied');
    startTransition(() => router.replace(`${pathname}?${params.toString()}`, { scroll: false }));
  };

  // Búsqueda con debounce
  useEffect(() => {
    const current = searchParams.get('q') ?? '';
    if (query === current) return;
    const t = setTimeout(() => update('q', query.trim()), 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const allCount = categories.reduce((acc, c) => acc + Number(c.totalProductos ?? 0), 0);

  const chip = (selected: boolean) =>
    `inline-flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-all ${
      selected
        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
        : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-indigo-50 hover:text-indigo-700 hover:ring-indigo-200'
    }`;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar productos..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-10 text-sm text-slate-900 shadow-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
          />
          {query && (
            <button onClick={() => setQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600" aria-label="Limpiar búsqueda">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <p className="flex items-center gap-2 text-sm text-slate-500">
          {isPending && <Loader2 className="h-4 w-4 animate-spin text-indigo-500" />}
          {total} {total === 1 ? 'producto' : 'productos'}
        </p>
      </div>

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        <button onClick={() => update('category', '')} className={chip(!active)}>
          Todos <span className="opacity-70">{allCount}</span>
        </button>
        {categories.map((c) => (
          <button key={c.id} onClick={() => update('category', String(c.id))} className={chip(active === String(c.id))}>
            {c.nombre} <span className="opacity-70">{c.totalProductos ?? 0}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
