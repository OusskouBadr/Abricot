import { authenticatedFetch } from '@/lib/api';

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const response = await authenticatedFetch('/projects', {
      method: 'POST',
      body: JSON.stringify(body),
    });

    const result = await response.json();

    return Response.json(result, {
      status: response.status,
    });
  } catch {
    return Response.json(
      {
        success: false,
        message: 'Impossible de créer le projet.',
      },
      { status: 503 },
    );
  }
}
