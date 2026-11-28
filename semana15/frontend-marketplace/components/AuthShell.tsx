import Link from 'next/link';
import { ShoppingBag, Sparkles } from 'lucide-react';

export default function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-indigo-700 via-violet-700 to-fuchsia-700 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="bg-grid absolute inset-0" />
        <div className="absolute -right-20 top-20 h-72 w-72 rounded-full bg-fuchsia-400/30 blur-3xl" />
        <div className="absolute -left-10 bottom-10 h-72 w-72 rounded-full bg-indigo-300/30 blur-3xl" />
        <Link href="/" className="relative flex items-center gap-2.5 text-white">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25">
            <ShoppingBag className="h-5 w-5" />
          </span>
          <span className="text-xl font-bold">ProductStore</span>
        </Link>
        <div className="relative">
          <Sparkles className="animate-float h-10 w-10 text-amber-200" />
          <h2 className="mt-6 text-4xl font-extrabold leading-tight text-white">
            Todo en tecnología,
            <br /> en un solo lugar.
          </h2>
          <p className="mt-4 max-w-sm text-indigo-100">
            Inicia sesión para explorar el catálogo, ver el detalle de cada producto y, si eres administrador, gestionar el inventario.
          </p>
        </div>
        <p className="relative text-sm text-indigo-200">© {new Date().getFullYear()} ProductStore</p>
      </div>

      <div className="flex items-center justify-center bg-slate-50 px-4 py-12">
        <div className="animate-fade-up w-full max-w-md">
          <div className="mb-8 flex items-center gap-2 lg:hidden">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-white">
              <ShoppingBag className="h-5 w-5" />
            </span>
            <span className="text-lg font-bold text-slate-900">ProductStore</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">{title}</h1>
          <p className="mt-2 text-slate-500">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
