import { authenticatedFetch } from '@/lib/api';

export type User = {
  id: string;
  email: string;
  name?: string | null;
};

export async function getCurrentUser(): Promise<User | null> {
  try {
    const response = await authenticatedFetch('/auth/profile');

    if (!response.ok) {
      return null;
    }

    const result = await response.json();

    return result.success ? (result.data?.user ?? null) : null;
  } catch {
    return null;
  }
}
