'use client';

import Image from 'next/image';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Avatar from '@/components/ui/Avatar';
import TaskStatusBadge from '@/components/tasks/TaskStatusBadge';
import type { User } from '@/lib/auth';

type GeneratedStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';

type GeneratedTask = {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  assigneeIds: string[];
  status: GeneratedStatus;
};

type GenerateTasksButtonProps = {
  projectId: string;
  members: User[];
};

const statuses: GeneratedStatus[] = ['TODO', 'IN_PROGRESS', 'DONE'];

export default function GenerateTasksButton({ projectId, members }: GenerateTasksButtonProps) {
  const router = useRouter();

  const [isOpen, setIsOpen] = useState(false);
  const [hasGenerated, setHasGenerated] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [tasks, setTasks] = useState<GeneratedTask[]>([]);

  const [editingTask, setEditingTask] = useState<GeneratedTask | null>(null);

  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveUncertain, setSaveUncertain] = useState(false);
  const [error, setError] = useState('');

  const [commonDueDate, setCommonDueDate] = useState('');
  const [showDeadline, setShowDeadline] = useState(false);

  const isLoading = isGenerating || isSaving;
  // Fonction pour fermer et réinitialiser la modale
  function closeModal() {
    setIsOpen(false);
    setHasGenerated(false);
    setPrompt('');
    setTasks([]);
    setEditingTask(null);
    setCommonDueDate('');
    setShowDeadline(false);
    setSaveUncertain(false);
    setError('');
  }

  // Génération de tâches avec l'IA en envoyant le prompt a la route ia
  async function generateTasks() {
    if (!prompt.trim() || isLoading || saveUncertain) return;

    setIsGenerating(true);
    setError('');

    try {
      const response = await fetch(`/api/projects/${projectId}/ai`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Impossible de générer les tâches.');
      }

      const generatedTasks: GeneratedTask[] = result.data.tasks.map(
        (task: { title: string; description: string }) => ({
          id: crypto.randomUUID(),
          title: task.title,
          description: task.description,
          dueDate: '',
          assigneeIds: [],
          status: 'TODO',
        }),
      );

      setTasks((previous) => [...previous, ...generatedTasks]);

      setHasGenerated(true);
      setPrompt('');
      setShowDeadline(false);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Une erreur est survenue.');
    } finally {
      setIsGenerating(false);
    }
  }

  // Suppression d'une suggestion
  function removeTask(id: string) {
    setTasks((previous) => previous.filter((task) => task.id !== id));
  }

  // Ouverture de la modale de modification
  function editTask(task: GeneratedTask) {
    setEditingTask({
      ...task,
      assigneeIds: [...task.assigneeIds],
    });

    setError('');
  }

  //Annule la modif
  function cancelEdit() {
    setEditingTask(null);
    setError('');
  }

  // Modification d'un champ de la tâche
  function updateEditingTask(changes: Partial<GeneratedTask>) {
    setEditingTask((previous) => (previous ? { ...previous, ...changes } : null));
  }

  // Sélection des collaborateurs ( Ajout ou retire )
  function toggleAssignee(userId: string) {
    setEditingTask((previous) => {
      if (!previous) return null;

      return {
        ...previous,
        assigneeIds: previous.assigneeIds.includes(userId)
          ? previous.assigneeIds.filter((id) => id !== userId)
          : [...previous.assigneeIds, userId],
      };
    });
  }

  // Validation locale d'une suggestion
  function saveEditedTask() {
    if (
      !editingTask ||
      editingTask.title.trim().length < 2 ||
      editingTask.title.length > 200 ||
      !editingTask.description.trim() ||
      editingTask.description.length > 1000
    ) {
      setError('Veuillez compléter correctement la tâche.');
      return;
    }

    setTasks((previous) =>
      previous.map((task) => (task.id === editingTask.id ? editingTask : task)),
    );

    setHasGenerated(true);
    setEditingTask(null);
    setError('');
  }

  // Enregistrement définitif dans le projet
  async function saveTasks() {
    if (tasks.length === 0 || isLoading || saveUncertain) return;

    setError('');

    const invalidTask = tasks.find(
      (task) =>
        task.title.trim().length < 2 ||
        task.title.length > 200 ||
        !task.description.trim() ||
        task.description.length > 1000,
    );

    if (invalidTask) {
      editTask(invalidTask);
      setError('Veuillez compléter correctement cette tâche.');
      return;
    }

    if (tasks.some((task) => !task.dueDate) && !commonDueDate) {
      setShowDeadline(true);
      return;
    }

    setIsSaving(true);

    const warnings: string[] = [];

    try {
      for (const task of tasks) {
        const response = await fetch(`/api/projects/${projectId}/tasks`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            title: task.title.trim(),
            description: task.description.trim(),
            dueDate: new Date(`${task.dueDate || commonDueDate}T00:00:00Z`).toISOString(),
            assigneeIds: task.assigneeIds,
            status: task.status,
          }),
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || 'Impossible de créer une tâche.');
        }

        // Évite de recréer une tâche déjà enregistrée.
        setTasks((previous) => previous.filter((item) => item.id !== task.id));

        if (result.warning) {
          warnings.push(result.warning);
        }
      }

      if (warnings.length > 0) {
        setSaveUncertain(true);
        setError('Les tâches ont été créées, mais certains statuts doivent être vérifiés.');
        return;
      }

      closeModal();
    } catch (error) {
      setSaveUncertain(true);

      setError(
        `${error instanceof Error ? error.message : 'Erreur.'} Vérifiez les tâches enregistrées avant de réessayer.`,
      );
    } finally {
      // Actualise les données serveur
      router.refresh();
      setIsSaving(false);
    }
  }

  const canEdit =
    editingTask !== null &&
    editingTask.title.trim().length >= 2 &&
    editingTask.title.length <= 200 &&
    editingTask.description.trim().length > 0 &&
    editingTask.description.length <= 1000;

  return (
    <>
      {/* Bouton IA */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Générer des tâches avec l’intelligence artificielle"
        className="inline-flex h-[50px] w-[94px] shrink-0 cursor-pointer items-center justify-center gap-[10px] rounded-[10px] bg-[#D3590B] text-sm text-white transition-colors hover:bg-[#B84D09] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D3590B]"
      >
        <Image src="/icons/ai.svg" alt="" width={18} height={18} />
        IA
      </button>

      {/* Modale de génération et de suggestions */}
      {isOpen && !editingTask && (
        <Modal
          key={hasGenerated ? 'ai-list' : 'ai-create'}
          title={
            <span className="flex items-center gap-2">
              <span aria-hidden="true" className="text-2xl text-[#D3590B]">
                ✦
              </span>

              {hasGenerated ? 'Vos tâches...' : 'Créer une tâche'}
            </span>
          }
          onClose={closeModal}
          isLoading={isLoading}
          size={hasGenerated ? 'ai-list' : 'ai'}
        >
          <div className="flex min-w-0 flex-1 flex-col">
            {error && (
              <p role="alert" className="mb-5 text-sm text-red-700">
                {error}
              </p>
            )}

            {isGenerating && (
              <p role="status" className="my-8 text-center text-sm text-gray-600">
                Génération des tâches en cours...
              </p>
            )}

            {/* Cartes des suggestions */}
            {hasGenerated && (
              <>
                <div className="flex flex-col gap-6">
                  {tasks.map((task) => (
                    <article
                      key={task.id}
                      className="flex min-h-[144px] flex-col justify-center rounded-lg border border-gray-200 bg-white px-5 py-5 sm:px-9 sm:py-6"
                    >
                      <h3 className="text-base font-semibold wrap-anywhere">{task.title}</h3>

                      <p className="mt-2 text-sm wrap-anywhere text-gray-600">{task.description}</p>

                      {task.dueDate && (
                        <p className="mt-2 text-xs text-gray-600">
                          Échéance :{' '}
                          {new Date(`${task.dueDate}T00:00:00Z`).toLocaleDateString('fr-FR', {
                            day: 'numeric',
                            month: 'long',
                            timeZone: 'UTC',
                          })}
                        </p>
                      )}

                      {/* Actions de la carte */}
                      <div className="mt-6 flex items-center gap-3 text-xs text-gray-600">
                        <button
                          type="button"
                          disabled={isLoading || saveUncertain}
                          onClick={() => removeTask(task.id)}
                          className="flex cursor-pointer items-center gap-1.5 rounded hover:text-red-700 focus-visible:outline-2"
                        >
                          <span aria-hidden="true">🗑︎</span>
                          Supprimer
                        </button>

                        <span aria-hidden="true" className="text-gray-300">
                          |
                        </span>

                        <button
                          type="button"
                          disabled={isLoading || saveUncertain}
                          onClick={() => editTask(task)}
                          className="flex cursor-pointer items-center gap-1.5 rounded hover:text-[#D3590B] focus-visible:outline-2"
                        >
                          <span aria-hidden="true">✎</span>
                          Modifier
                        </button>
                      </div>
                    </article>
                  ))}
                </div>

                {tasks.length === 0 && !saveUncertain && (
                  <p className="py-8 text-center text-sm text-gray-600">Aucune suggestion.</p>
                )}

                {/* Échéance commune */}
                {showDeadline && tasks.some((task) => !task.dueDate) && (
                  <div className="mt-5">
                    <Input
                      id="ai-common-deadline"
                      label="Échéance des tâches sans date"
                      type="date"
                      value={commonDueDate}
                      onChange={(event) => setCommonDueDate(event.target.value)}
                      disabled={isLoading}
                      required
                      compact
                    />
                  </div>
                )}

                {/* Ajout définitif au projet */}
                <Button
                  onClick={saveTasks}
                  isLoading={isSaving}
                  loadingLabel="Enregistrement..."
                  disabled={
                    tasks.length === 0 ||
                    saveUncertain ||
                    (showDeadline && tasks.some((task) => !task.dueDate) && !commonDueDate)
                  }
                  className="mt-6 self-center"
                >
                  + Ajouter les tâches
                </Button>
              </>
            )}

            {/* Champ de prompt */}
            <form
              onSubmit={(event) => {
                event.preventDefault();
                generateTasks();
              }}
              className={
                hasGenerated
                  ? '-mx-4 mt-6 border-t border-gray-100 px-4 pt-6 sm:-mx-[73px] sm:px-[73px]'
                  : 'mt-auto'
              }
            >
              <div className="flex min-h-[56px] items-center gap-2 rounded-[10px] bg-[#F6F7F8] py-1 pr-1 pl-5 focus-within:ring-2 focus-within:ring-[#D3590B]">
                <textarea
                  id="ai-prompt"
                  aria-label="Décrivez les tâches que vous souhaitez ajouter"
                  placeholder="Décrivez les tâches que vous souhaitez ajouter..."
                  value={prompt}
                  onChange={(event) => setPrompt(event.target.value)}
                  onKeyDown={(event) => {
                    if (
                      event.key === 'Enter' &&
                      !event.shiftKey &&
                      !event.nativeEvent.isComposing
                    ) {
                      event.preventDefault();

                      if (!event.repeat) {
                        event.currentTarget.form?.requestSubmit();
                      }
                    }
                  }}
                  maxLength={2000}
                  rows={2}
                  disabled={isLoading || saveUncertain}
                  className="min-w-0 flex-1 resize-none bg-transparent py-2 text-xs text-[#202020] outline-none placeholder:text-gray-600"
                />

                <button
                  type="submit"
                  aria-label="Générer les tâches"
                  disabled={!prompt.trim() || isLoading || saveUncertain}
                  className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-[#D3590B] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#D3590B]">
                    <Image src="/icons/ai.svg" alt="" width={10} height={10} />
                  </span>
                </button>
              </div>
            </form>
          </div>
        </Modal>
      )}

      {/* Modale dédiée à la modification */}
      {isOpen && editingTask && (
        <Modal title="Modifier" onClose={cancelEdit}>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              saveEditedTask();
            }}
            className="flex flex-col gap-5"
          >
            {error && (
              <p role="alert" className="text-sm text-red-700">
                {error}
              </p>
            )}

            <Input
              id="ai-edit-title"
              label="Titre"
              value={editingTask.title}
              onChange={(event) =>
                updateEditingTask({
                  title: event.target.value,
                })
              }
              minLength={2}
              maxLength={200}
              required
              compact
            />

            <div className="flex flex-col gap-2">
              <label htmlFor="ai-edit-description" className="text-xs font-medium">
                Description
              </label>

              <textarea
                id="ai-edit-description"
                value={editingTask.description}
                onChange={(event) =>
                  updateEditingTask({
                    description: event.target.value,
                  })
                }
                maxLength={1000}
                rows={3}
                required
                className="w-full resize-y rounded-md border border-gray-300 p-3 text-sm focus-visible:outline-2 focus-visible:outline-[#D45500]"
              />
            </div>

            <Input
              id="ai-edit-deadline"
              label="Échéance"
              type="date"
              value={editingTask.dueDate}
              onChange={(event) =>
                updateEditingTask({
                  dueDate: event.target.value,
                })
              }
              compact
            />

            {/* Collaborateurs */}
            <div className="flex flex-col gap-2">
              <p className="text-xs font-medium">Assigné à :</p>

              <details className="rounded-[4px] border border-gray-300">
                <summary className="flex min-h-[50px] cursor-pointer list-none items-center justify-between gap-2 px-4 text-xs text-[#6B7280] focus-visible:outline-2 focus-visible:outline-[#D45500] [&::-webkit-details-marker]:hidden">
                  {editingTask.assigneeIds.length > 0
                    ? `${editingTask.assigneeIds.length} collaborateur(s)`
                    : 'Choisir les collaborateurs'}

                  <span aria-hidden="true" className="mr-1 h-2 w-2 rotate-45 border-r border-b" />
                </summary>

                <div className="max-h-44 overflow-y-auto border-t border-gray-200 p-3">
                  {members.map((user) => (
                    <label
                      key={user.id}
                      className="flex cursor-pointer items-center gap-3 rounded-md p-2 text-xs hover:bg-gray-100"
                    >
                      <input
                        type="checkbox"
                        checked={editingTask.assigneeIds.includes(user.id)}
                        onChange={() => toggleAssignee(user.id)}
                        className="accent-[#D3590B]"
                      />

                      <Avatar name={user.name} email={user.email} size="small" variant="gray" />

                      {user.name || user.email}
                    </label>
                  ))}
                </div>
              </details>
            </div>

            {/* Statut */}
            <fieldset>
              <legend className="mb-3 text-xs font-medium">Statut :</legend>

              <div className="flex flex-wrap gap-2">
                {statuses.map((status) => (
                  <label key={status} className="cursor-pointer">
                    <input
                      type="radio"
                      name="ai-task-status"
                      value={status}
                      checked={editingTask.status === status}
                      onChange={() => updateEditingTask({ status })}
                      className="peer sr-only"
                    />

                    <span className="inline-flex rounded-full peer-checked:ring-1 peer-checked:ring-gray-700 peer-focus-visible:ring-2 peer-focus-visible:ring-[#D45500]">
                      <TaskStatusBadge status={status} />
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <Button type="submit" disabled={!canEdit} className="mt-8 w-[242px] self-start">
              Enregistrer
            </Button>
          </form>
        </Modal>
      )}
    </>
  );
}
