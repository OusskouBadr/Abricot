import { cookies } from 'next/headers';

export type User = {
  id: string;
  email: string;
  name?: string | null;
};

export async function getCurrentUser(): Promise<User | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get('abricot_token')?.value;

  if (!token) {
    return null;
  }

  try {
    const response = await fetch(`${process.env.API_URL}/auth/profile`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      return null;
    }

    const result = await response.json();

    return result.success ? (result.data?.user ?? null) : null;
  } catch {
    return null;
  }
}
