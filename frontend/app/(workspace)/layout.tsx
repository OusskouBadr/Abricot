import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import LogoutButton from '@/components/layout/LogoutButton';
import Link from 'next/link';
import type { ReactNode } from 'react';
export const instant = false;

export default async function WorkspaceLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  return (
    <div className="min-h-screen md:flex">
      <nav
        aria-label="Navigation principale"
        className="border-b p-6 md:w-64 md:border-r md:border-b-0"
      >
        <Link href="/dashboard" className="text-xl font-bold">
          Abricot
        </Link>

        <ul className="mt-6 flex flex-col gap-4">
          <li>
            <Link href="/dashboard">Tableau de bord</Link>
          </li>
          <li>
            <Link href="/projects">Mes projets</Link>
          </li>
          <li>
            <Link href="/profile">Mon profil</Link>
          </li>
          <li>
            <LogoutButton />
          </li>
        </ul>
      </nav>

      <div className="min-w-0 flex-1 p-6">{children}</div>
    </div>
  );
}
