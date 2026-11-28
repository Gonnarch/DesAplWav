'use client';

import { decodeJwt } from 'jose';
import { AuthData, SessionUser } from '@/types/product';

export const TOKEN_COOKIE = 'token';

export function getToken(): string | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${TOKEN_COOKIE}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

export function getSessionUser(): SessionUser | null {
  const token = getToken();
  if (!token) return null;
  try {
    return decodeJwt(token) as unknown as SessionUser;
  } catch {
    return null;
  }
}

export function saveSession({ token }: AuthData) {
  const { exp } = decodeJwt(token);
  const maxAge = exp ? exp - Math.floor(Date.now() / 1000) : 86400;
  const secure = location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${TOKEN_COOKIE}=${encodeURIComponent(token)}; Path=/; Max-Age=${maxAge}; SameSite=Lax${secure}`;
}

export function clearSession() {
  document.cookie = `${TOKEN_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
}

export function authHeaders(): HeadersInit {
  const token = getToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}
