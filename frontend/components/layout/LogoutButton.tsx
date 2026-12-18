'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LogoutButton() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleLogout() {
    if (isLoading) return;

    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error('Erreur de déconnexion');
      }

      router.replace('/login');
      router.refresh();
    } catch {
      setError('Impossible de se déconnecter. Réessayez.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleLogout}
        disabled={isLoading}
        className="min-h-[50px] w-full cursor-pointer rounded-[10px] bg-[#1F1F1F] px-6 py-[13px] text-sm text-white transition-colors hover:bg-[#383838] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D45500] disabled:opacity-60 sm:w-auto"
      >
        {isLoading ? 'Déconnexion...' : 'Se déconnecter'}
      </button>

      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
