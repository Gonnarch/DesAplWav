import { cookies } from 'next/headers';
import { decodeJwt } from 'jose';
import { SessionUser } from '@/types/product';
import NavbarClient from './NavbarClient';

export default async function Navbar() {
  const token = (await cookies()).get('token')?.value;
  let user: SessionUser | null = null;
  if (token) {
    try {
      user = decodeJwt(token) as unknown as SessionUser;
    } catch {
      user = null;
    }
  }
  return <NavbarClient user={user} />;
}
