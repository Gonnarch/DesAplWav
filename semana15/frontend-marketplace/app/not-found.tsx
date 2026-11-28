import Link from 'next/link';
import { SearchX } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-24 text-center">
      <SearchX className="h-14 w-14 text-indigo-300" />
      <h1 className="mt-4 text-3xl font-bold text-slate-900">Página no encontrada</h1>
      <p className="mt-2 text-slate-500">El producto o la página que buscas no existe.</p>
      <Link href="/" className="mt-6 rounded-xl bg-indigo-600 px-5 py-2.5 font-semibold text-white hover:bg-indigo-700">
        Ir al catálogo
      </Link>
    </div>
  );
}
