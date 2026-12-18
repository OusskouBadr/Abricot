'use client';

import { useState } from 'react';
import type { SubmitEvent } from 'react';
import { useRouter } from 'next/navigation';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import Avatar from '@/components/ui/Avatar';
import TaskStatusBadge from '@/components/tasks/TaskStatusBadge';
import type { Task, TaskStatus } from '@/lib/tasks';
import type { User } from '@/lib/auth';

type TaskFormModalProps = {
  projectId: string;
  members: User[];
  task?: Task;
  onClose: () => void;
};

export default function TaskFormModal({ projectId, members, task, onClose }: TaskFormModalProps) {
  const router = useRouter();

  const [title, setTitle] = useState(task?.title || '');
  const [description, setDescription] = useState(task?.description || '');
  const [dueDate, setDueDate] = useState(task?.dueDate?.slice(0, 10) || '');
  const [status, setStatus] = useState<TaskStatus>(task?.status || 'TODO');

  const [assigneeIds, setAssigneeIds] = useState<string[]>(
    task?.assignees.map(({ user }) => user.id) || [],
  );

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [warning, setWarning] = useState('');

  const statuses: TaskStatus[] = ['TODO', 'IN_PROGRESS', 'DONE'];

  if (task?.status === 'CANCELLED') {
    statuses.push('CANCELLED');
  }

  function toggleAssignee(userId: string) {
    setAssigneeIds((previous) =>
      previous.includes(userId) ? previous.filter((id) => id !== userId) : [...previous, userId],
    );
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isLoading || warning) return;

    setIsLoading(true);
    setError('');

    const endpoint = task
      ? `/api/projects/${projectId}/tasks/${task.id}`
      : `/api/projects/${projectId}/tasks`;

    try {
      const response = await fetch(endpoint, {
        method: task ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          dueDate: new Date(`${dueDate}T00:00:00Z`).toISOString(),
          status,
          assigneeIds,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Impossible d’enregistrer la tâche.');
      }

      router.refresh();

      if (result.warning) {
        setWarning(result.warning);
        return;
      }

      onClose();
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Impossible d’enregistrer la tâche.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Modal title={task ? 'Modifier' : 'Créer une tâche'} onClose={onClose} isLoading={isLoading}>
      {warning ? (
        <div className="flex flex-col gap-6">
          <p role="status" className="text-sm text-[#92400E]">
            {warning}
          </p>

          <Button compact onClick={onClose} className="self-start">
            Fermer
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}

          <fieldset disabled={isLoading} className="flex min-w-0 flex-col gap-6">
            <Input
              id="task-title"
              label="Titre*"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              minLength={2}
              maxLength={200}
              required
              compact
            />

            <Input
              id="task-description"
              label="Description*"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={1000}
              required
              compact
            />

            <Input
              id="task-deadline"
              label="Échéance*"
              type="date"
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
              required
              compact
            />

            {/* Sélection des collaborateurs du projet */}
            <div className="flex flex-col gap-2">
              <p className="text-xs font-medium">Assigné à :</p>

              <details className="rounded-[4px] border border-gray-300">
                <summary className="flex min-h-[50px] cursor-pointer list-none items-center justify-between gap-2 px-4 text-xs text-[#6B7280] focus-visible:outline-2 focus-visible:outline-[#D45500] [&::-webkit-details-marker]:hidden">
                  {assigneeIds.length > 0
                    ? `${assigneeIds.length} collaborateur${assigneeIds.length > 1 ? 's' : ''}`
                    : 'Choisir un ou plusieurs collaborateurs'}

                  <span
                    aria-hidden="true"
                    className="mr-1 h-2 w-2 rotate-45 border-r border-b border-[#202020]"
                  />
                </summary>

                <div className="max-h-44 overflow-y-auto border-t border-gray-200 p-3">
                  {members.map((user) => (
                    <label
                      key={user.id}
                      className="flex cursor-pointer items-center gap-3 rounded-md p-2 text-xs hover:bg-gray-100"
                    >
                      <input
                        type="checkbox"
                        checked={assigneeIds.includes(user.id)}
                        onChange={() => toggleAssignee(user.id)}
                        className="accent-[#D45500]"
                      />

                      <Avatar name={user.name} email={user.email} size="small" variant="gray" />

                      {user.name || user.email}
                    </label>
                  ))}
                </div>
              </details>
            </div>

            {/* Sélection du statut */}
            <fieldset>
              <legend className="mb-3 text-xs font-medium">Statut :</legend>

              <div className="flex flex-wrap gap-2">
                {statuses.map((value) => (
                  <label key={value} className="cursor-pointer">
                    <input
                      type="radio"
                      name="task-status"
                      value={value}
                      checked={status === value}
                      onChange={() => setStatus(value)}
                      className="peer sr-only"
                    />

                    <span className="inline-flex rounded-full peer-checked:ring-1 peer-checked:ring-gray-700 peer-focus-visible:ring-2 peer-focus-visible:ring-[#D45500]">
                      <TaskStatusBadge status={value} />
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          </fieldset>

          <Button
            type="submit"
            compact
            isLoading={isLoading}
            loadingLabel="Enregistrement..."
            disabled={title.trim().length < 2 || !description.trim() || !dueDate}
            className={`mt-8 self-start ${task ? 'w-[242px]' : 'w-[181px]'}`}
          >
            {task ? 'Enregistrer' : '+ Ajouter une tâche'}
          </Button>
        </form>
      )}
    </Modal>
  );
}
