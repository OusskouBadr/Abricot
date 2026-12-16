import { authenticatedFetch } from '@/lib/api';
import type { Project } from '@/lib/projects';

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PUT(request: Request, { params }: RouteContext) {
  const { id } = await params;
  const endpoint = `/projects/${encodeURIComponent(id)}`;

  try {
    const { name, description, contributors } = await request.json();

    if (
      typeof name !== 'string' ||
      typeof description !== 'string' ||
      !Array.isArray(contributors) ||
      contributors.some((email) => typeof email !== 'string')
    ) {
      return Response.json(
        {
          success: false,
          message: 'Données invalides.',
        },
        { status: 400 },
      );
    }

    const projectResponse = await authenticatedFetch(endpoint);
    const projectResult = await projectResponse.json();

    if (!projectResponse.ok || !projectResult.success) {
      return Response.json(projectResult, {
        status: projectResponse.status,
      });
    }

    const project: Project = projectResult.data.project;

    // Modification des informations du projet.
    const response = await authenticatedFetch(endpoint, {
      method: 'PUT',
      body: JSON.stringify({ name, description }),
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      return Response.json(result, {
        status: response.status,
      });
    }

    const members = project.members.filter((member) => member.userId !== project.ownerId);

    const selectedEmails = new Set<string>(
      contributors.map((email: string) => email.trim().toLowerCase()),
    );

    selectedEmails.delete(project.owner.email.toLowerCase());

    // Ajout des nouveaux contributeurs.
    for (const email of selectedEmails) {
      const alreadyMember = members.some((member) => member.user.email.toLowerCase() === email);

      if (!alreadyMember) {
        const addResponse = await authenticatedFetch(`${endpoint}/contributors`, {
          method: 'POST',
          body: JSON.stringify({ email }),
        });

        if (!addResponse.ok) {
          return Response.json(
            {
              success: false,
              message: `Impossible d'ajouter ${email}. Certaines modifications peuvent déjà être enregistrées.`,
            },
            { status: addResponse.status },
          );
        }
      }
    }

    // Retrait des contributeurs désélectionnés.
    for (const member of members) {
      if (!selectedEmails.has(member.user.email.toLowerCase())) {
        const removeResponse = await authenticatedFetch(
          `${endpoint}/contributors/${member.userId}`,
          {
            method: 'DELETE',
          },
        );

        if (!removeResponse.ok) {
          return Response.json(
            {
              success: false,
              message:
                'Impossible de retirer un contributeur. Certaines modifications peuvent déjà être enregistrées.',
            },
            { status: removeResponse.status },
          );
        }
      }
    }

    return Response.json({
      success: true,
      message: 'Projet modifié avec succès.',
    });
  } catch {
    return Response.json(
      {
        success: false,
        message: 'Impossible de modifier le projet.',
      },
      { status: 503 },
    );
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const { id } = await params;

  try {
    const response = await authenticatedFetch(`/projects/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });

    const result = await response.json();

    return Response.json(result, {
      status: response.status,
    });
  } catch {
    return Response.json(
      {
        success: false,
        message: 'Impossible de supprimer le projet.',
      },
      { status: 503 },
    );
  }
}
