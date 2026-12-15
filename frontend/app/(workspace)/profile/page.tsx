import LogoutButton from '@/components/layout/LogoutButton';

export default function ProfilePage() {
  return (
    <section className="rounded-lg border border-gray-200 bg-white p-8">
      <h1 className="mb-6 text-xl font-medium text-[#202020]">Mon compte</h1>

      <LogoutButton />
    </section>
  );
}
