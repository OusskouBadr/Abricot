import { authenticatedFetch } from '@/lib/api';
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
  const response = await authenticatedFetch('/dashboard/assigned-tasks');
  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || 'Impossible de récupérer les tâches assignées.',
    );
  }

  const tasks: DashboardTask[] = result.data.tasks;

  // Classement par priorité, puis par échéance.
  return tasks.sort(
    (a, b) =>
      priorityOrder[b.priority] - priorityOrder[a.priority] ||
      (a.dueDate || '9999').localeCompare(b.dueDate || '9999'),
  );
}