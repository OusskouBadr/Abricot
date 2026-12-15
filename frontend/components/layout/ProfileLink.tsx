'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Avatar from '@/components/ui/Avatar';
import type { User } from '@/lib/auth';

type ProfileLinkProps = {
  user: User;
};

export default function ProfileLink({ user }: ProfileLinkProps) {
  const pathname = usePathname();
  const isActive = pathname === '/profile';

  return (
    <Link
      href="/profile"
      aria-label="Accéder à mon compte"
      aria-current={isActive ? 'page' : undefined}
      className="rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D45500]"
    >
      <Avatar name={user.name} email={user.email} isActive={isActive} />
    </Link>
  );
}
