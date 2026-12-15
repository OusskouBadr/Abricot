import type { ReactNode } from 'react';
import Footer from '@/components/layout/Footer';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import Header from '@/components/layout/Header';

export const instant = false;

export default async function WorkspaceLayout({ children }: { children: ReactNode }) {
  await connection();

  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F9FAFB] text-[#202020]">
      <Header user={user} />

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-8 md:px-[7%] md:py-14">
        {children}
      </main>

      <Footer />
    </div>
  );
}
