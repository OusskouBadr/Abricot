'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

type NavLinkProps = {
  href: string;
  label: string;
  icon: string;
  activeIcon: string;
};

export default function NavLink({ href, label, icon, activeIcon }: NavLinkProps) {
  const pathname = usePathname();

  const isActive = pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      aria-current={pathname === href ? 'page' : undefined}
      className={`flex items-center justify-center gap-3 rounded-xl px-8 py-4 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D45500] ${
        isActive ? 'bg-[#111111] text-white' : 'bg-white text-[#D45500] hover:bg-[#FFE8D9]'
      }`}
    >
      <span className="relative block h-6 w-6 shrink-0">
        <Image
          src={isActive ? activeIcon : icon}
          alt=""
          fill
          sizes="24px"
          className="object-contain"
        />
      </span>

      {label}
    </Link>
  );
}
