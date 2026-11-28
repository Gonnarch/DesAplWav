import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Product } from '@/types/product';
import { formatPrice } from '@/lib/api';
import ProductImage from './ProductImage';

export default function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  return (
    <Link
      href={`/products/${product.id}`}
      style={{ animationDelay: `${Math.min(index, 12) * 60}ms` }}
      className="group animate-fade-up flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-100"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <ProductImage
          src={product.imageUrl}
          alt={product.nombre}
          className="h-full w-full transition-transform duration-500 group-hover:scale-110"
        />
        {product.category && (
          <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-indigo-700 shadow-sm backdrop-blur">
            {product.category.nombre}
          </span>
        )}
        <span className="absolute right-3 top-3 flex h-9 w-9 translate-y-2 items-center justify-center rounded-full bg-indigo-600 text-white opacity-0 shadow-lg transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h2 className="text-base font-semibold text-slate-900 transition-colors group-hover:text-indigo-700">
          {product.nombre}
        </h2>
        {product.descripcion && (
          <p className="mt-1 line-clamp-2 text-sm text-slate-500">{product.descripcion}</p>
        )}
        <p className="mt-auto pt-4 text-xl font-bold text-slate-900">{formatPrice(product.precio)}</p>
      </div>
    </Link>
  );
}
