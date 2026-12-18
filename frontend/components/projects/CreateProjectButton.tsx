'use client';

import { useState } from 'react';
import type { SubmitEvent } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import ContributorSelect from '@/components/projects/ContributorSelect';
import type { User } from '@/lib/auth';

export default function CreateProjectButton({ currentUserId }: { currentUserId?: string }) {
  const router = useRouter();

  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [contributors, setContributors] = useState<User[]>([]);
  const [error, setError] = useState('');

  function closeModal() {
    setIsOpen(false);
    setName('');
    setDescription('');
    setContributors([]);
    setError('');
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isLoading) return;

    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim(),
          contributors: contributors.map((user) => user.email),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message);
      }

      closeModal();
      router.refresh();
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Impossible de créer le projet.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      <Button
        onClick={() => setIsOpen(true)}
        className="w-[181px]"
      >
        + Créer un projet
      </Button>

      {isOpen && (
        <Modal title="Créer un projet" onClose={closeModal} isLoading={isLoading}>
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            {error && (
              <p role="alert" className="text-sm text-red-700">
                {error}
              </p>
            )}

            <fieldset disabled={isLoading} className="flex min-w-0 flex-col gap-5">
              <Input
                id="project-name"
                label="Titre*"
                value={name}
                onChange={(event) => setName(event.target.value)}
                minLength={2}
                maxLength={100}
                compact
                required
              />

              <Input
                id="project-description"
                label="Description*"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                maxLength={500}
                compact
                required
              />

              <ContributorSelect
                selected={contributors}
                onChange={setContributors}
                excludeUserId={currentUserId}
              />
            </fieldset>

            <Button
              type="submit"
              compact
              isLoading={isLoading}
              loadingLabel="Création..."
              disabled={name.trim().length < 2 || !description.trim()}
              className="mt-4 self-start"
            >
              Ajouter un projet
            </Button>
          </form>
        </Modal>
      )}
    </>
  );
}
