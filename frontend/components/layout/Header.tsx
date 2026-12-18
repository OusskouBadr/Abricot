import Image from 'next/image';
import Link from 'next/link';
import NavLink from '@/components/layout/NavLink';
import ProfileLink from '@/components/layout/ProfileLink';
import type { User } from '@/lib/auth';

type HeaderProps = {
  user: User;
};

export default function Header({ user }: HeaderProps) {
  return (
    <header className="bg-white shadow-sm">
      <div className="mx-auto flex min-h-24 max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 py-4 md:flex-nowrap md:px-[7%]">
        {/* Logo Abricot */}
        <Link
          href="/dashboard"
          aria-label="Abricot - Accueil"
          className="relative block h-[30px] w-[112px] shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D45500] sm:w-[146px]"
        >
          <Image
            src="/images/logo-abricot.svg"
            alt="Abricot"
            fill
            sizes="(min-width: 640px) 146px, 112px"
            loading="eager"
            className="object-contain"
          />
        </Link>

        {/* Navigation principale */}
        <nav
          aria-label="Navigation principale"
          className="order-3 grid w-full grid-cols-2 gap-2 md:order-none md:flex md:w-auto md:items-center md:justify-center md:gap-4 lg:gap-16"
        >
          <NavLink
            href="/dashboard"
            label="Tableau de bord"
            icon="/icons/dashboard.svg"
            activeIcon="/icons/dashboard-active.svg"
          />

          <NavLink
            href="/projects"
            label="Projets"
            icon="/icons/folder.svg"
            activeIcon="/icons/folder-active.svg"
          />
        </nav>

        {/* Accès au compte utilisateur */}
        <ProfileLink user={user} />
      </div>
    </header>
  );
}
