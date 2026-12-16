import { authenticatedFetch } from '@/lib/api';
import type { User } from '@/lib/auth';

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE' | 'CANCELLED';

export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export type TaskAssignee = {
  id: string;
  user: User;
};

export type TaskComment = {
  id: string;
  content: string;
  createdAt: string;
  author: User;
};

export type Task = {
  id: string;
  projectId: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
  assignees: TaskAssignee[];
  comments: TaskComment[];
};

export async function getTasks(projectId: string): Promise<Task[]> {
  const response = await authenticatedFetch(`/projects/${projectId}/tasks`);

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || 'Impossible de récupérer les tâches.');
  }

  return result.data.tasks;
}
