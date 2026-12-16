'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import TaskFormModal from '@/components/tasks/TaskFormModal';
import type { Task } from '@/lib/tasks';
import type { User } from '@/lib/auth';

type TaskActionsProps = {
  task: Task;
  members: User[];
  canEdit: boolean;
};

export default function TaskActions({ task, members, canEdit }: TaskActionsProps) {
  const router = useRouter();
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [activeModal, setActiveModal] = useState<'edit' | 'delete' | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Ferme le menu au clic extérieur ou avec la touche Échap.
  useEffect(() => {
    if (!isOpen) return;

    function handleOutsideClick(event: PointerEvent) {
      if (event.target instanceof Node && !menuRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false);
        buttonRef.current?.focus();
      }
    }

    document.addEventListener('pointerdown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('pointerdown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  function openModal(type: 'edit' | 'delete') {
    setIsOpen(false);
    setError('');
    setActiveModal(type);
  }

  async function handleDelete() {
    if (isLoading) return;

    setIsLoading(true);
    setError('');

    try {
      const response = await fetch(`/api/projects/${task.projectId}/tasks/${task.id}`, {
        method: 'DELETE',
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Impossible de supprimer la tâche.');
      }

      setActiveModal(null);
      router.refresh();
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Impossible de supprimer la tâche.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div ref={menuRef} className="relative shrink-0">
      <button
        ref={buttonRef}
        type="button"
        aria-label={`Actions de la tâche ${task.title}`}
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className="cursor-pointer rounded-lg focus-visible:outline-2 focus-visible:outline-[#D45500]"
      >
        <Image src="/icons/more.svg" alt="" width={48} height={48} />
      </button>

      {isOpen && (
        <div className="absolute top-full right-0 z-10 mt-2 w-36 rounded-md border border-gray-200 bg-white p-1 shadow-md">
          {canEdit && (
            <button
              type="button"
              onClick={() => openModal('edit')}
              className="w-full cursor-pointer rounded-md px-3 py-2 text-left text-sm hover:bg-gray-100"
            >
              Modifier
            </button>
          )}

          <button
            type="button"
            onClick={() => openModal('delete')}
            className="w-full cursor-pointer rounded-md px-3 py-2 text-left text-sm text-red-700 hover:bg-red-50"
          >
            Supprimer
          </button>
        </div>
      )}

      {activeModal === 'edit' && (
        <TaskFormModal
          projectId={task.projectId}
          members={members}
          task={task}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'delete' && (
        <Modal
          title="Supprimer la tâche"
          isLoading={isLoading}
          onClose={() => setActiveModal(null)}
        >
          <div className="flex flex-col gap-6">
            <p className="text-sm text-gray-600">
              Voulez-vous vraiment supprimer la tâche « {task.title} » ? Cette action est
              irréversible.
            </p>

            {error && (
              <p role="alert" className="text-sm text-red-700">
                {error}
              </p>
            )}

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
                onClick={() => setActiveModal(null)}
              >
                Annuler
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
