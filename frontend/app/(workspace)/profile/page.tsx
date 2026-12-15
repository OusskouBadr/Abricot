import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import ProfileForm from '@/components/profile/ProfileForm';
import LogoutButton from '@/components/layout/LogoutButton';

export const instant = false;

export default async function ProfilePage() {
  await connection();

  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  return (
    <div className="flex flex-col gap-6">
      <ProfileForm user={user} />

      <div>
        <LogoutButton />
      </div>
    </div>
  );
}
