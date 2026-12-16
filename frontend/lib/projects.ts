import { authenticatedFetch } from '@/lib/api';
import type { User } from '@/lib/auth';

export type ProjectRole = 'ADMIN' | 'CONTRIBUTOR';

export type ProjectMember = {
  id: string;
  userId: string;
  role: ProjectRole;
  user: User;
};

export type Project = {
  id: string;
  name: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
  ownerId: string;
  owner: User;
  members: ProjectMember[];
  userRole: ProjectRole | null;
  _count: {
    tasks: number;
  };
};

export async function getProjects(): Promise<Project[]> {
  const response = await authenticatedFetch('/projects');
  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || 'Impossible de récupérer les projets.');
  }

  return result.data.projects;
}

export type ProjectDetails = Project & {
  tasks: {
    id: string;
    status: string;
  }[];
};

export async function getProject(id: string): Promise<ProjectDetails> {
  const response = await authenticatedFetch(`/projects/${id}`);
  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || 'Impossible de récupérer le projet.');
  }

  return result.data.project;
}
