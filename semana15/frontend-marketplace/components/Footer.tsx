'use client';

import { usePathname } from 'next/navigation';
import { ShoppingBag } from 'lucide-react';

export default function Footer() {
  const pathname = usePathname();
  if (pathname === '/login' || pathname === '/register') return null;

  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 font-semibold text-slate-700">
          <ShoppingBag className="h-4 w-4 text-indigo-600" /> ProductStore
        </div>
        <p>© {new Date().getFullYear()} ProductStore. Todos los derechos reservados.</p>
      </div>
    </footer>
  );
}
