import { authenticatedFetch } from '@/lib/api';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('query')?.trim() || '';

  if (query.length < 2) {
    return Response.json({
      success: true,
      data: { users: [] },
    });
  }

  try {
    const response = await authenticatedFetch(`/users/search?query=${encodeURIComponent(query)}`);

    const result = await response.json();

    return Response.json(result, {
      status: response.status,
    });
  } catch {
    return Response.json(
      {
        success: false,
        message: 'Impossible de rechercher les utilisateurs.',
      },
      { status: 503 },
    );
  }
}
