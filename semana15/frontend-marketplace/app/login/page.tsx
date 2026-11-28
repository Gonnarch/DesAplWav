'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlertCircle, ArrowRight, Loader2, Lock, Mail } from 'lucide-react';
import AuthShell from '@/components/AuthShell';
import FormField from '@/components/FormField';
import { API_URL } from '@/lib/api';
import { saveSession } from '@/lib/session';
import { ApiResponse, AuthData } from '@/types/product';

function LoginForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data: ApiResponse<AuthData> = await res.json();
      if (!data.success) {
        setError(data.message);
        return;
      }
      saveSession(data.data);
      const next = searchParams.get('next');
      const fallback = data.data.user.role === 'ADMIN' ? '/admin' : '/';
      router.replace(next && next.startsWith('/') ? next : fallback);
      router.refresh();
    } catch {
      setError('No se pudo conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="animate-fade-up flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" /> {error}
        </div>
      )}
      <FormField
        label="Correo electrónico"
        icon={Mail}
        type="email"
        placeholder="tu@correo.com"
        value={form.email}
        onChange={(e) => setForm({ ...form, email: e.target.value })}
        required
      />
      <FormField
        label="Contraseña"
        icon={Lock}
        type="password"
        placeholder="••••••••"
        value={form.password}
        onChange={(e) => setForm({ ...form, password: e.target.value })}
        required
      />
      <button
        type="submit"
        disabled={loading}
        className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-3 font-semibold text-white shadow-lg shadow-indigo-200 transition-all hover:-translate-y-0.5 hover:shadow-xl disabled:opacity-60"
      >
        {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <>Iniciar sesión <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></>}
      </button>
      <p className="text-center text-sm text-slate-500">
        ¿No tienes cuenta?{' '}
        <Link href="/register" className="font-semibold text-indigo-600 hover:text-indigo-700">
          Regístrate
        </Link>
      </p>
    </form>
  );
}

export default function LoginPage() {
  return (
    <AuthShell title="Bienvenido de nuevo" subtitle="Ingresa tus credenciales para continuar">
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
