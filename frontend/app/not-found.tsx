import Image from 'next/image';
import Link from 'next/link';
import Footer from '@/components/layout/Footer';

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col bg-[#F9FAFB] text-[#202020]">
      <header className="bg-white shadow-sm">
        <div className="mx-auto flex min-h-24 max-w-[1440px] items-center px-4 md:px-[7%]">
          <Link
            href="/dashboard"
            aria-label="Abricot - Accueil"
            className="relative h-10 w-[146px]"
          >
            <Image
              src="/images/logo-abricot.svg"
              alt="Abricot"
              fill
              sizes="146px"
              className="object-contain"
            />
          </Link>
        </div>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        <p className="text-7xl font-bold text-[#D3590B] sm:text-9xl">404</p>

        <h1 className="mt-6 text-2xl font-semibold sm:text-3xl">Page introuvable</h1>

        <p className="mt-4 max-w-md text-sm text-gray-600 sm:text-base">
          La page que vous recherchez est introuvable ou a été supprimée.
        </p>

        <Link
          href="/dashboard"
          className="mt-10 inline-flex min-h-[50px] items-center justify-center rounded-[10px] bg-[#1F1F1F] px-8 py-[13px] text-center text-sm text-white transition-colors hover:bg-[#383838] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D3590B]"
        >
          Retour au tableau de bord
        </Link>
      </main>

      <Footer />
    </div>
  );
}
