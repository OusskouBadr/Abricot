import { authenticatedFetch } from '@/lib/api';

type RouteContext = {
  params: Promise<{
    id: string;
    taskId: string;
  }>;
};

export async function PUT(request: Request, { params }: RouteContext) {
  const { id, taskId } = await params;
  const endpoint = `/projects/${encodeURIComponent(id)}`;

  try {
    // Vérification des droits selon les spécifications fonctionnelles.
    const projectResponse = await authenticatedFetch(endpoint);
    const projectResult = await projectResponse.json();

    if (!projectResponse.ok || !projectResult.success) {
      return Response.json(projectResult, {
        status: projectResponse.status,
      });
    }

    if (projectResult.data.project.userRole !== 'ADMIN') {
      return Response.json(
        {
          success: false,
          message: 'Vous ne pouvez pas modifier cette tâche.',
        },
        { status: 403 },
      );
    }

    const body = await request.json();

    const response = await authenticatedFetch(`${endpoint}/tasks/${encodeURIComponent(taskId)}`, {
      method: 'PUT',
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
        message: 'Impossible de modifier la tâche.',
      },
      { status: 503 },
    );
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const { id, taskId } = await params;

  try {
    const response = await authenticatedFetch(
      `/projects/${encodeURIComponent(id)}/tasks/${encodeURIComponent(taskId)}`,
      {
        method: 'DELETE',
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
        message: 'Impossible de supprimer la tâche.',
      },
      { status: 503 },
    );
  }
}
