import { cookies } from 'next/headers';

export async function authenticatedFetch(
  endpoint: string,
  options: RequestInit = {},
): Promise<Response> {
  const cookieStore = await cookies();
  const token = cookieStore.get('abricot_token')?.value;

  if (!token) {
    return Response.json(
      {
        success: false,
        message: 'Authentification requise.',
      },
      { status: 401 },
    );
  }

  const headers = new Headers(options.headers);

  headers.set('Authorization', `Bearer ${token}`);

  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  return fetch(`${process.env.API_URL}${endpoint}`, {
    ...options,
    headers,
    cache: 'no-store',
    signal: AbortSignal.timeout(10000),
  });
}
