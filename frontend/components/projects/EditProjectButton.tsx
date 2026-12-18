'use client';

import { useState } from 'react';
import type { SubmitEvent } from 'react';
import { useRouter } from 'next/navigation';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import ContributorSelect from '@/components/projects/ContributorSelect';
import type { Project } from '@/lib/projects';
import type { User } from '@/lib/auth';

export default function EditProjectButton({ project }: { project: Project }) {
  const router = useRouter();

  const [isOpen, setIsOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [name, setName] = useState(project.name);
  const [description, setDescription] = useState(project.description || '');

  const [contributors, setContributors] = useState<User[]>([]);
  const [error, setError] = useState('');

  function openModal() {
    setName(project.name);
    setDescription(project.description || '');
    setContributors(
      project.members
        .filter((member) => member.userId !== project.ownerId)
        .map((member) => member.user),
    );
    setError('');
    setIsDeleting(false);
    setIsOpen(true);
  }

  function closeModal() {
    setIsOpen(false);
    setIsDeleting(false);
    setError('');
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isLoading) return;

    setIsLoading(true);
    setError('');

    try {
      const response = await fetch(`/api/projects/${project.id}`, {
        method: 'PUT',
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
      setError(error instanceof Error ? error.message : 'Impossible de modifier le projet.');

      router.refresh();
    } finally {
      setIsLoading(false);
    }
  }

  async function handleDelete() {
    if (isLoading) return;

    setIsLoading(true);
    setError('');

    try {
      const response = await fetch(`/api/projects/${project.id}`, {
        method: 'DELETE',
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message);
      }

      closeModal();
      router.replace('/projects');
      router.refresh();
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Impossible de supprimer le projet.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={openModal}
        className="cursor-pointer text-sm text-[#D45500] underline"
      >
        Modifier
      </button>

      {isOpen && (
        <Modal
          title={isDeleting ? 'Supprimer le projet' : 'Modifier un projet'}
          onClose={closeModal}
          isLoading={isLoading}
        >
          {error && (
            <p role="alert" className="mb-5 text-sm text-red-700">
              {error}
            </p>
          )}

          {isDeleting ? (
            <div className="flex flex-col gap-6">
              <p className="text-sm text-gray-600">
                Voulez-vous vraiment supprimer le projet « {project.name} » ? Ses tâches seront
                également supprimées. Cette action est irréversible.
              </p>

              <div className="flex flex-wrap gap-3">
                <Button
                  compact
                  isLoading={isLoading}
                  loadingLabel="Suppression..."
                  onClick={handleDelete}
                >
                  Supprimer
                </Button>

                <Button
                  compact
                  variant="secondary"
                  disabled={isLoading}
                  onClick={() => {
                    setIsDeleting(false);
                    setError('');
                  }}
                >
                  Annuler
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <fieldset disabled={isLoading} className="flex min-w-0 flex-col gap-5">
                <Input
                  id="edit-project-name"
                  label="Titre*"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  minLength={2}
                  maxLength={100}
                  compact
                  required
                />

                <Input
                  id="edit-project-description"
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
                  excludeUserId={project.ownerId}
                />
              </fieldset>

              <Button
                compact
                type="submit"
                isLoading={isLoading}
                loadingLabel="Enregistrement..."
                disabled={name.trim().length < 2 || !description.trim()}
                className="mt-4 self-start"
              >
                Enregistrer
              </Button>

              <button
                type="button"
                disabled={isLoading}
                onClick={() => {
                  setError('');
                  setIsDeleting(true);
                }}
                className="mt-3 self-start text-xs text-red-700 underline"
              >
                Supprimer le projet
              </button>
            </form>
          )}
        </Modal>
      )}
    </>
  );
}
