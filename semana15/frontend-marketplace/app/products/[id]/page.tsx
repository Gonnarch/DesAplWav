import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, BadgeCheck, RotateCcw, ShoppingCart, Truck } from 'lucide-react';
import { formatPrice, getProduct, getProducts } from '@/lib/api';
import ProductImage from '@/components/ProductImage';
import ProductCard from '@/components/ProductCard';

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) {
    notFound();
  }

  const related = product.categoryId
    ? (await getProducts({ categoryId: String(product.categoryId) })).filter((p) => p.id !== product.id).slice(0, 4)
    : [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/"
        className="group mb-8 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition-colors hover:text-indigo-600"
      >
        <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" /> Volver a productos
      </Link>

      <div className="animate-fade-up grid gap-10 overflow-hidden rounded-3xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-2 md:p-6">
        <div className="overflow-hidden rounded-2xl">
          <ProductImage src={product.imageUrl} alt={product.nombre} className="aspect-square h-full w-full" />
        </div>

        <div className="flex flex-col py-2 md:pr-4">
          {product.category && (
            <Link
              href={`/?category=${product.category.id}`}
              className="w-fit rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
            >
              {product.category.nombre}
            </Link>
          )}
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">{product.nombre}</h1>
          <p className="mt-4 bg-gradient-to-r from-indigo-600 to-fuchsia-600 bg-clip-text text-4xl font-black text-transparent">
            {formatPrice(product.precio)}
          </p>

          {product.descripcion && (
            <div className="mt-6">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Descripción</h2>
              <p className="mt-2 leading-relaxed text-slate-600">{product.descripcion}</p>
            </div>
          )}

          <button className="mt-8 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3.5 font-semibold text-white shadow-lg shadow-indigo-200 transition-all hover:-translate-y-0.5 hover:shadow-xl">
            <ShoppingCart className="h-5 w-5" /> Añadir al carrito
          </button>

          <div className="mt-8 grid grid-cols-3 gap-3 text-center text-xs text-slate-600">
            <div className="rounded-xl bg-slate-50 p-3"><Truck className="mx-auto mb-1 h-5 w-5 text-indigo-500" />Envío gratis</div>
            <div className="rounded-xl bg-slate-50 p-3"><BadgeCheck className="mx-auto mb-1 h-5 w-5 text-indigo-500" />Garantía 1 año</div>
            <div className="rounded-xl bg-slate-50 p-3"><RotateCcw className="mx-auto mb-1 h-5 w-5 text-indigo-500" />30 días devolución</div>
          </div>

          <div className="mt-auto pt-6 text-sm text-slate-400">ID del producto: {product.id}</div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-6 text-xl font-bold text-slate-900">También te puede interesar</h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
