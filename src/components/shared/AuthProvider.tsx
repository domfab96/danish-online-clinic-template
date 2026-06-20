'use client';

import { SessionProvider } from 'next-auth/react';
import type { Session } from 'next-auth';

interface Props {
  children: React.ReactNode;
  session: Session | null;
}

/**
 * Thin wrapper so SessionProvider (a Client Component) can be used
 * inside the Server Component RootLayout without "use client" leaking up.
 */
export default function AuthProvider({ children, session }: Props) {
  return <SessionProvider session={session}>{children}</SessionProvider>;
}
