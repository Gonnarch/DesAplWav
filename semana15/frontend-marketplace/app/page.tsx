import { Suspense } from 'react';
import { PackageSearch, ShieldAlert, Sparkles, Truck, ShieldCheck, Headphones } from 'lucide-react';
import { getCategories, getProducts } from '@/lib/api';
import ProductCard from '@/components/ProductCard';
import CatalogFilters from '@/components/CatalogFilters';
import ProductImage from '@/components/ProductImage';

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string; denied?: string }>;
}) {
  const { category, q, denied } = await searchParams;
  const [products, categories] = await Promise.all([
    getProducts({ categoryId: category, search: q }),
    getCategories(),
  ]);
  const activeCategory = categories.find((c) => String(c.id) === category);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-700 via-violet-700 to-fuchsia-700">
        <div className="bg-grid absolute inset-0" />
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-fuchsia-400/30 blur-3xl" />
        <div className="absolute -bottom-32 left-10 h-80 w-80 rounded-full bg-indigo-400/30 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:px-8 lg:py-20">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white ring-1 ring-white/25">
              <Sparkles className="h-3.5 w-3.5" /> Nueva temporada tech
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
              La tecnología que buscas,{' '}
              <span className="bg-gradient-to-r from-amber-200 to-pink-200 bg-clip-text text-transparent">al mejor precio</span>
            </h1>
            <p className="mt-4 max-w-md text-indigo-100">
              Laptops, periféricos, audio y más. Filtra por categoría, busca en segundos y encuentra lo que necesitas.
            </p>
            <div className="mt-8 flex flex-wrap gap-6 text-sm text-indigo-100">
              <span className="flex items-center gap-2"><Truck className="h-4 w-4" /> Envío a todo el Perú</span>
              <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4" /> Garantía oficial</span>
              <span className="flex items-center gap-2"><Headphones className="h-4 w-4" /> Soporte 24/7</span>
            </div>
          </div>
          <div className="relative hidden h-72 md:block">
            {products.slice(0, 3).map((p, i) => (
              <div
                key={p.id}
                className="animate-float absolute w-44 overflow-hidden rounded-2xl bg-white/95 p-2 shadow-2xl"
                style={{
                  left: `${[8, 42, 22][i]}%`,
                  top: `${[4, 18, 52][i]}%`,
                  animationDelay: `${i * 1.2}s`,
                  zIndex: 3 - i,
                }}
              >
                <ProductImage src={p.imageUrl} alt={p.nombre} className="h-24 w-full rounded-xl" />
                <p className="mt-2 truncate px-1 text-xs font-semibold text-slate-800">{p.nombre}</p>
                <p className="px-1 pb-1 text-xs font-bold text-indigo-600">S/ {Number(p.precio).toFixed(2)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {denied && (
          <div className="animate-fade-up mb-6 flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            <ShieldAlert className="h-5 w-5 shrink-0" />
            No tienes permisos para acceder a esa página. Solo los administradores pueden entrar al panel.
          </div>
        )}

        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">{activeCategory ? activeCategory.nombre : 'Todos los productos'}</h2>
            <p className="mt-1 text-sm text-slate-500">
              {q ? <>Resultados para “{q}”</> : 'Explora nuestro catálogo'}
            </p>
          </div>
        </div>

        <Suspense>
          <CatalogFilters categories={categories} total={products.length} />
        </Suspense>

        {products.length === 0 ? (
          <div className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
            <PackageSearch className="h-12 w-12 text-slate-300" />
            <p className="mt-3 font-medium text-slate-700">No hay productos disponibles</p>
            <p className="text-sm text-slate-500">Prueba con otra categoría o búsqueda.</p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
