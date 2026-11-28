'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, ArrowRight, Loader2, Lock, Mail, User } from 'lucide-react';
import AuthShell from '@/components/AuthShell';
import FormField from '@/components/FormField';
import { API_URL } from '@/lib/api';
import { saveSession } from '@/lib/session';
import { ApiResponse, AuthData } from '@/types/product';

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ nombre: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const strength = Math.min(
    4,
    [/.{6,}/, /[A-Z]/, /[0-9]/, /[^A-Za-z0-9]/].filter((r) => r.test(form.password)).length
  );
  const strengthColors = ['bg-slate-200', 'bg-rose-400', 'bg-amber-400', 'bg-lime-500', 'bg-emerald-500'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm) {
      setError('Las contraseñas no coinciden');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre: form.nombre, email: form.email, password: form.password }),
      });
      const data: ApiResponse<AuthData> = await res.json();
      if (!data.success) {
        setError(data.message);
        return;
      }
      saveSession(data.data);
      router.replace('/');
      router.refresh();
    } catch {
      setError('No se pudo conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Crea tu cuenta" subtitle="Regístrate gratis y empieza a explorar">
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="animate-fade-up flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0" /> {error}
          </div>
        )}
        <FormField label="Nombre completo" icon={User} placeholder="Tu nombre" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} required />
        <FormField label="Correo electrónico" icon={Mail} type="email" placeholder="tu@correo.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        <div>
          <FormField label="Contraseña" icon={Lock} type="password" placeholder="Mínimo 6 caracteres" minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          <div className="mt-2 flex gap-1.5">
            {[1, 2, 3, 4].map((i) => (
              <span key={i} className={`h-1.5 flex-1 rounded-full transition-colors ${i <= strength ? strengthColors[strength] : 'bg-slate-200'}`} />
            ))}
          </div>
        </div>
        <FormField label="Confirmar contraseña" icon={Lock} type="password" placeholder="Repite tu contraseña" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} required />
        <button
          type="submit"
          disabled={loading}
          className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-3 font-semibold text-white shadow-lg shadow-indigo-200 transition-all hover:-translate-y-0.5 hover:shadow-xl disabled:opacity-60"
        >
          {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <>Crear cuenta <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></>}
        </button>
        <p className="text-center text-sm text-slate-500">
          ¿Ya tienes cuenta?{' '}
          <Link href="/login" className="font-semibold text-indigo-600 hover:text-indigo-700">
            Inicia sesión
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
