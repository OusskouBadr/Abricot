import { authenticatedFetch } from '@/lib/api';

type RouteContext = {
  params: Promise<{
    id: string;
    taskId: string;
  }>;
};

export async function POST(request: Request, { params }: RouteContext) {
  const { id, taskId } = await params;

  try {
    const body = await request.json();
    const content = body?.content;

    if (typeof content !== 'string' || !content.trim() || content.trim().length > 2000) {
      return Response.json(
        {
          success: false,
          message: 'Le commentaire est invalide.',
        },
        { status: 400 },
      );
    }

    const response = await authenticatedFetch(
      `/projects/${encodeURIComponent(id)}/tasks/${encodeURIComponent(taskId)}/comments`,
      {
        method: 'POST',
        body: JSON.stringify({
          content: content.trim(),
        }),
      },
    );

    const result = await response.json();

    return Response.json(result, {
      status: response.status,
    });
  } catch {
    return Response.json(
      {
        success: false,
        message: 'Impossible d’ajouter le commentaire.',
      },
      { status: 503 },
    );
  }
}
