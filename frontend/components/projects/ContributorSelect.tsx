'use client';

import { useState } from 'react';
import type { User } from '@/lib/auth';
import Avatar from '@/components/ui/Avatar';

type ContributorSelectProps = {
  selected: User[];
  onChange: (users: User[]) => void;
  excludeUserId?: string;
};

export default function ContributorSelect({
  selected,
  onChange,
  excludeUserId,
}: ContributorSelectProps) {
  const [query, setQuery] = useState('');
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [error, setError] = useState('');

  async function searchUsers() {
    if (query.trim().length < 2 || isLoading) return;

    setIsLoading(true);
    setError('');
    setUsers([]);

    try {
      const response = await fetch(`/api/users/search?query=${encodeURIComponent(query.trim())}`);

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message);
      }

      setUsers(result.data.users);
      setHasSearched(true);
    } catch {
      setError('Impossible de rechercher les utilisateurs.');
    } finally {
      setIsLoading(false);
    }
  }

  const availableUsers = users.filter(
    (user) => user.id !== excludeUserId && !selected.some((member) => member.id === user.id),
  );

  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs font-medium">Contributeurs</p>

      <details className="rounded-[4px] border border-gray-300">
        <summary className="flex min-h-[50px] cursor-pointer list-none items-center justify-between gap-2 px-4 text-xs text-[#6B7280] focus-visible:outline-2 focus-visible:outline-[#D45500] [&::-webkit-details-marker]:hidden">
          {selected.length > 0
            ? `${selected.length} collaborateur${selected.length > 1 ? 's' : ''}`
            : 'Choisir un ou plusieurs collaborateurs'}

          <span
            aria-hidden="true"
            className="mr-1 h-2 w-2 rotate-45 border-r border-b border-[#202020]"
          />
        </summary>

        <div className="flex flex-col gap-3 border-t border-gray-200 p-3">
          <input
            aria-label="Rechercher un contributeur"
            placeholder="Nom ou adresse e-mail"
            value={query}
            disabled={isLoading}
            onChange={(event) => {
              setQuery(event.target.value);
              setHasSearched(false);
              setUsers([]);
              setError('');
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                searchUsers();
              }
            }}
            className="w-full rounded-md border border-gray-300 p-2 text-sm"
          />

          <button
            type="button"
            onClick={searchUsers}
            disabled={isLoading || query.trim().length < 2}
            className="rounded-md bg-gray-100 p-2 text-sm disabled:opacity-50"
          >
            {isLoading ? 'Recherche...' : 'Rechercher'}
          </button>

          {error && (
            <p role="alert" className="text-xs text-red-700">
              {error}
            </p>
          )}

          {hasSearched && availableUsers.length === 0 && (
            <p role="status" className="text-xs text-gray-600">
              Aucun utilisateur disponible.
            </p>
          )}

          <div className="max-h-40 overflow-y-auto">
            {availableUsers.map((user) => (
              <button
                key={user.id}
                type="button"
                onClick={() => onChange([...selected, user])}
                className="flex w-full cursor-pointer items-center gap-2 rounded-md p-2 text-left text-sm hover:bg-gray-100"
              >
                <Avatar name={user.name} email={user.email} size="small" variant="gray" />

                {user.name || user.email}
              </button>
            ))}
          </div>
        </div>
      </details>

      <div className="flex flex-wrap gap-2">
        {selected.map((user) => (
          <span
            key={user.id}
            className="flex items-center gap-2 rounded-full bg-gray-100 px-3 py-1 text-xs"
          >
            {user.name || user.email}

            <button
              type="button"
              aria-label={`Retirer ${user.name || user.email}`}
              onClick={() => onChange(selected.filter((member) => member.id !== user.id))}
              className="cursor-pointer text-gray-600"
            >
              ×
            </button>
          </span>
        ))}
      </div>
    </div>
  );
}
