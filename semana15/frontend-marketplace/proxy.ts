// Proxy (antes "middleware" en Next.js <16): valida la sesión y el rol antes de renderizar.
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

type Role = 'ADMIN' | 'CUSTOMER';

// Matriz de acceso por rol
const ACCESS: { pattern: RegExp; roles: Role[] }[] = [
  { pattern: /^\/admin(\/.*)?$/, roles: ['ADMIN'] },
  { pattern: /^\/products\/[^/]+$/, roles: ['CUSTOMER', 'ADMIN'] },
  { pattern: /^\/$/, roles: ['CUSTOMER', 'ADMIN'] },
];

const PUBLIC_ROUTES = ['/login', '/register'];

async function getRole(token?: string): Promise<Role | null> {
  if (!token) return null;
  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    const { payload } = await jwtVerify(token, secret);
    return (payload.role as Role) ?? null;
  } catch {
    return null;
  }
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const role = await getRole(request.cookies.get('token')?.value);

  // Usuario con sesión que entra a login/registro -> al catálogo
  if (PUBLIC_ROUTES.includes(pathname)) {
    return role ? NextResponse.redirect(new URL('/', request.url)) : NextResponse.next();
  }

  const rule = ACCESS.find((r) => r.pattern.test(pathname));
  if (!rule) return NextResponse.next();

  // Sin sesión (o token inválido) -> login, recordando a dónde quería ir
  if (!role) {
    const url = new URL('/login', request.url);
    url.searchParams.set('next', pathname + search);
    const res = NextResponse.redirect(url);
    res.cookies.delete('token');
    return res;
  }

  // Con sesión pero sin permiso -> catálogo con aviso
  if (!rule.roles.includes(role)) {
    const url = new URL('/', request.url);
    url.searchParams.set('denied', '1');
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp|ico)$).*)'],
};
