import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';

export const instant = false;

export default async function Home() {
  const user = await getCurrentUser();

  redirect(user ? '/dashboard' : '/login');
}
