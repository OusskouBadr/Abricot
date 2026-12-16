import { authenticatedFetch } from '@/lib/api';

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const endpoint = `/projects/${encodeURIComponent(id)}/tasks`;

  try {
    const { status = 'TODO', ...taskData } = await request.json();

    if (!['TODO', 'IN_PROGRESS', 'DONE'].includes(status)) {
      return Response.json(
        {
          success: false,
          message: 'Statut de tâche invalide.',
        },
        { status: 400 },
      );
    }

    // Création de la tâche avec le statut par défaut du backend.
    const response = await authenticatedFetch(endpoint, {
      method: 'POST',
      body: JSON.stringify(taskData),
    });

    const result = await response.json();

    if (!response.ok || !result.success || status === 'TODO') {
      return Response.json(result, {
        status: response.status,
      });
    }

    // Modification du statut uniquement si nécessaire.
    try {
      const taskId = result.data.task.id;

      const updateResponse = await authenticatedFetch(`${endpoint}/${taskId}`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });

      const updateResult = await updateResponse.json();

      if (updateResponse.ok && updateResult.success) {
        return Response.json(updateResult, {
          status: 201,
        });
      }
    } catch {
      // La tâche a déjà été créée : on évite une nouvelle soumission.
    }

    return Response.json(
      {
        ...result,
        warning:
          'La tâche a été créée, mais son statut n’a pas pu être confirmé. Vérifiez-le dans la liste.',
      },
      { status: 201 },
    );
  } catch {
    return Response.json(
      {
        success: false,
        message: 'Impossible de créer la tâche. Vérifiez la liste avant de réessayer.',
      },
      { status: 503 },
    );
  }
}
