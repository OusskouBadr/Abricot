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
  // ...options récupère les options transmise a la fonction et no-store évite la mise en cache de la requete
  return fetch(`${process.env.API_URL}${endpoint}`, {
    ...options,
    headers,
    cache: 'no-store',
    // Timeout = délai max ( ici 10s )
    signal: AbortSignal.timeout(10000),
  });
}
