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

export default function NavLink({
  href,
  label,
  icon,
  activeIcon,
}: NavLinkProps) {
  const pathname = usePathname();

  const isActive =
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      aria-current={pathname === href ? 'page' : undefined}
      className={`flex min-w-0 items-center justify-center gap-2 rounded-xl px-2 py-3 text-center text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D45500] sm:px-4 sm:text-sm md:gap-3 md:py-4 lg:px-8 ${
        isActive
          ? 'bg-[#111111] text-white'
          : 'bg-white text-[#D45500] hover:bg-[#FFE8D9]'
      }`}
    >
      <span className="relative block h-5 w-5 shrink-0 md:h-6 md:w-6">
        <Image
          src={isActive ? activeIcon : icon}
          alt=""
          fill
          sizes="(min-width: 768px) 24px, 20px"
          className="object-contain"
        />
      </span>

      {label}
    </Link>
  );
}