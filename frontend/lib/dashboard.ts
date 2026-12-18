import { authenticatedFetch } from '@/lib/api';
import { getProjects } from '@/lib/projects';
import type { Task } from '@/lib/tasks';

export type DashboardTask = Task & {
  project: {
    id: string;
    name: string;
    description: string | null;
  };
};

const priorityOrder = {
  URGENT: 4,
  HIGH: 3,
  MEDIUM: 2,
  LOW: 1,
};

export async function getAssignedTasks(): Promise<DashboardTask[]> {
  const [response, projects] = await Promise.all([
    authenticatedFetch('/dashboard/assigned-tasks'),
    getProjects(),
  ]);

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || 'Impossible de récupérer les tâches assignées.');
  }

  const tasks: DashboardTask[] = result.data.tasks;

  // Liste des projets auxquels l'utilisateur a toujours accès.
  const accessibleProjectIds = new Set(projects.map((project) => project.id));

  // Filtrage des tâches accessibles et classement par priorité.
  return tasks
    .filter((task) => accessibleProjectIds.has(task.projectId))
    .sort(
      (a, b) =>
        priorityOrder[b.priority] - priorityOrder[a.priority] ||
        (a.dueDate || '9999').localeCompare(b.dueDate || '9999'),
    );
}
