'use client';

import Image from 'next/image';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import type { User } from '@/lib/auth';

type GeneratedTask = {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  assigneeIds: string[];
};

type GenerateTasksButtonProps = {
  projectId: string;
  members: User[];
};

export default function GenerateTasksButton({
  projectId,
  members,
}: GenerateTasksButtonProps) {
  const router = useRouter();

  const [isOpen, setIsOpen] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [tasks, setTasks] = useState<GeneratedTask[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [saveUncertain, setSaveUncertain] = useState(false);

  const isLoading = isGenerating || isSaving;

  function closeModal() {
    setIsOpen(false);
    setPrompt('');
    setTasks([]);
    setError('');
    setSaveUncertain(false);
  }

  // Génération des suggestions avec l'IA
  async function generateTasks() {
    if (!prompt.trim() || isLoading) return;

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
        throw new Error(
          result.message || 'Impossible de générer les tâches.',
        );
      }

      const generatedTasks = result.data.tasks.map(
        (task: { title: string; description: string }) => ({
          id: crypto.randomUUID(),
          title: task.title,
          description: task.description,
          dueDate: '',
          assigneeIds: [],
        }),
      );

      setTasks(generatedTasks);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Une erreur est survenue.',
      );
    } finally {
      setIsGenerating(false);
    }
  }

  // Modification d'une suggestion
  function updateTask(id: string, changes: Partial<GeneratedTask>) {
    setTasks((previous) =>
      previous.map((task) =>
        task.id === id ? { ...task, ...changes } : task,
      ),
    );
  }

  // Suppression d'une suggestion
  function removeTask(id: string) {
    setTasks((previous) =>
      previous.filter((task) => task.id !== id),
    );
  }

  // Ajout manuel d'une suggestion
  function addTask() {
    setTasks((previous) => [
      ...previous,
      {
        id: crypto.randomUUID(),
        title: '',
        description: '',
        dueDate: '',
        assigneeIds: [],
      },
    ]);
  }

  // Assignation des collaborateurs
  function toggleAssignee(taskId: string, userId: string) {
    setTasks((previous) =>
      previous.map((task) =>
        task.id === taskId
          ? {
              ...task,
              assigneeIds: task.assigneeIds.includes(userId)
                ? task.assigneeIds.filter((id) => id !== userId)
                : [...task.assigneeIds, userId],
            }
          : task,
      ),
    );
  }

  // Vérification des champs obligatoires
  const canSave =
    tasks.length > 0 &&
    tasks.every(
      (task) =>
        task.title.trim().length >= 2 &&
        task.title.length <= 200 &&
        task.description.trim().length > 0 &&
        task.description.length <= 1000 &&
        task.dueDate,
    );

  // Enregistrement des tâches validées dans le projet
  async function saveTasks() {
    if (!canSave || isLoading || saveUncertain) return;

    setIsSaving(true);
    setError('');

    try {
      for (const task of tasks) {
        const response = await fetch(
          `/api/projects/${projectId}/tasks`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              title: task.title.trim(),
              description: task.description.trim(),
              dueDate: new Date(
                `${task.dueDate}T00:00:00Z`,
              ).toISOString(),
              status: 'TODO',
              assigneeIds: task.assigneeIds,
            }),
          },
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || 'Impossible de créer une tâche.',
          );
        }

        // Retire les tâches déjà enregistrées des suggestions
        setTasks((previous) =>
          previous.filter((item) => item.id !== task.id),
        );
      }

      closeModal();
    } catch (error) {
      setSaveUncertain(true);

      setError(
        `${error instanceof Error ? error.message : 'Erreur.'} Vérifiez les tâches du projet avant de réessayer.`,
      );
    } finally {
      router.refresh();
      setIsSaving(false);
    }
  }

  return (
    <>
      {/* Bouton IA */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Générer des tâches avec l’intelligence artificielle"
        className="inline-flex h-[50px] w-[94px] shrink-0 cursor-pointer items-center justify-center gap-[10px] rounded-[10px] bg-[#D3590B] text-sm text-white transition-colors hover:bg-[#B84D09] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D3590B]"
      >
        <Image
          src="/icons/ai.svg"
          alt=""
          width={18}
          height={18}
        />

        IA
      </button>

      {isOpen && (
        <Modal
          title="Générer des tâches avec l’IA"
          onClose={closeModal}
          isLoading={isLoading}
          size={
            tasks.length > 0 || saveUncertain
              ? 'wide'
              : 'default'
          }
        >
          <div className="flex flex-col gap-5">
            {error && (
              <p role="alert" className="text-sm text-red-700">
                {error}
              </p>
            )}

            {/* Saisie du prompt */}
            {tasks.length === 0 && !saveUncertain ? (
              <>
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="ai-prompt"
                    className="text-sm font-medium"
                  >
                    Décrivez les tâches à réaliser
                  </label>

                  <textarea
                    id="ai-prompt"
                    value={prompt}
                    onChange={(event) =>
                      setPrompt(event.target.value)
                    }
                    placeholder="Exemple : développer une page de connexion avec authentification JWT..."
                    maxLength={2000}
                    disabled={isLoading}
                    rows={6}
                    className="w-full resize-y rounded-md border border-gray-300 bg-white p-3 text-sm focus-visible:outline-2 focus-visible:outline-[#D45500] disabled:bg-gray-100"
                  />
                </div>

                <Button
                  compact
                  onClick={generateTasks}
                  isLoading={isGenerating}
                  loadingLabel="Génération en cours..."
                  disabled={!prompt.trim()}
                >
                  Générer les tâches
                </Button>
              </>
            ) : (
              <>
                <p role="status" className="text-sm text-gray-600">
                  Vérifiez et complétez les tâches avant de les
                  ajouter au projet.
                </p>

                {/* Suggestions modifiables */}
                <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-2">
                  {tasks.map((task, index) => (
                    <fieldset
                      key={task.id}
                      disabled={isLoading || saveUncertain}
                      className="flex min-w-0 flex-col gap-4 rounded-lg border border-gray-200 bg-white p-4 sm:p-5"
                    >
                      <legend className="px-1 text-sm font-semibold">
                        Tâche {index + 1}
                      </legend>

                      {/* Suppression de la suggestion */}
                      <button
                        type="button"
                        onClick={() => removeTask(task.id)}
                        aria-label={`Supprimer la suggestion ${index + 1}`}
                        className="cursor-pointer self-end rounded text-xs text-red-700 hover:underline focus-visible:outline-2"
                      >
                        Supprimer
                      </button>

                      {/* Titre */}
                      <Input
                        id={`ai-title-${task.id}`}
                        label="Titre*"
                        value={task.title}
                        onChange={(event) =>
                          updateTask(task.id, {
                            title: event.target.value,
                          })
                        }
                        maxLength={200}
                        minLength={2}
                        required
                        compact
                      />

                      {/* Description */}
                      <div className="flex flex-col gap-2">
                        <label
                          htmlFor={`ai-description-${task.id}`}
                          className="text-xs font-medium"
                        >
                          Description*
                        </label>

                        <textarea
                          id={`ai-description-${task.id}`}
                          value={task.description}
                          onChange={(event) =>
                            updateTask(task.id, {
                              description: event.target.value,
                            })
                          }
                          maxLength={1000}
                          required
                          rows={3}
                          className="min-h-24 w-full resize-y rounded-md border border-gray-300 p-3 text-sm focus-visible:outline-2 focus-visible:outline-[#D45500] disabled:bg-gray-100"
                        />
                      </div>

                      {/* Échéance */}
                      <Input
                        id={`ai-date-${task.id}`}
                        label="Échéance*"
                        type="date"
                        value={task.dueDate}
                        onChange={(event) =>
                          updateTask(task.id, {
                            dueDate: event.target.value,
                          })
                        }
                        required
                        compact
                      />

                      {/* Sélection des collaborateurs */}
                      <fieldset className="min-w-0">
                        <legend className="mb-2 text-xs font-medium">
                          Assigné à :
                        </legend>

                        <details className="rounded-md border border-gray-300">
                          <summary className="flex min-h-10 cursor-pointer list-none items-center justify-between gap-2 rounded-md px-3 text-xs text-gray-600 focus-visible:outline-2 focus-visible:outline-[#D45500] [&::-webkit-details-marker]:hidden">
                            {task.assigneeIds.length > 0
                              ? `${task.assigneeIds.length} collaborateur(s)`
                              : 'Choisir les collaborateurs'}

                            <span
                              aria-hidden="true"
                              className="mr-1 h-2 w-2 shrink-0 rotate-45 border-r border-b border-[#1F1F1F]"
                            />
                          </summary>

                          <div className="max-h-44 overflow-y-auto border-t border-gray-200 p-2">
                            {members.map((user) => (
                              <label
                                key={user.id}
                                className="flex cursor-pointer items-center gap-3 rounded-md p-2 text-xs hover:bg-gray-100"
                              >
                                <input
                                  type="checkbox"
                                  checked={task.assigneeIds.includes(
                                    user.id,
                                  )}
                                  onChange={() =>
                                    toggleAssignee(task.id, user.id)
                                  }
                                  className="accent-[#D45500]"
                                />

                                <span className="wrap-anywhere">
                                  {user.name || user.email}
                                </span>
                              </label>
                            ))}
                          </div>
                        </details>
                      </fieldset>
                    </fieldset>
                  ))}
                </div>

                {/* Actions de la modale */}
                <div className="flex flex-col gap-3 border-t border-gray-200 pt-5 sm:flex-row sm:justify-between">
                  <Button
                    compact
                    variant="secondary"
                    onClick={addTask}
                    disabled={isLoading || saveUncertain}
                  >
                    + Ajouter une tâche
                  </Button>

                  <Button
                    compact
                    onClick={saveTasks}
                    isLoading={isSaving}
                    loadingLabel="Enregistrement..."
                    disabled={!canSave || saveUncertain}
                  >
                    Enregistrer les tâches ({tasks.length})
                  </Button>
                </div>
              </>
            )}
          </div>
        </Modal>
      )}
    </>
  );
}