import { authenticatedFetch } from '@/lib/api';

type GeneratedTask = {
  title: string;
  description: string;
};

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  try {
    // Vérification des droits d'accès au projet
    const projectResponse = await authenticatedFetch(
      `/projects/${encodeURIComponent(id)}`,
    );

    if (!projectResponse.ok) {
      return Response.json(
        {
          success: false,
          message: 'Projet inaccessible.',
        },
        { status: projectResponse.status },
      );
    }

    const projectResult = await projectResponse.json();
    const role = projectResult.data?.project?.userRole;

    if (!projectResult.success || !['ADMIN', 'CONTRIBUTOR'].includes(role)) {
      return Response.json(
        {
          success: false,
          message: 'Accès non autorisé.',
        },
        { status: 403 },
      );
    }

    const { prompt } = await request.json();

    if (typeof prompt !== 'string' || !prompt.trim() || prompt.length > 2000) {
      return Response.json(
        {
          success: false,
          message: 'Veuillez saisir une description valide.',
        },
        { status: 400 },
      );
    }

    const apiKey = process.env.GROQ_API_KEY;

    console.log('Clé Groq détectée :', Boolean(apiKey));

    if (!apiKey) {
      return Response.json(
        {
          success: false,
          message: "Le service d'IA n'est pas configuré.",
        },
        { status: 500 },
      );
    }

    // Génération des suggestions avec Groq
    const response = await fetch(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'openai/gpt-oss-20b',
          messages: [
            {
              role: 'system',
              content: `
                Tu es un assistant de gestion de projet.
                Génère entre 3 et 5 tâches pertinentes en français
                à partir de la demande de l'utilisateur.

                Chaque tâche doit contenir :
                - Un titre court et explicite.
                - Une description concise et concrète.

                Le titre doit contenir au maximum 200 caractères.
                La description doit contenir au maximum 1000 caractères.
              `,
            },
            {
              role: 'user',
              content: prompt.trim(),
            },
          ],
          response_format: {
            type: 'json_schema',
            json_schema: {
              name: 'generated_tasks',
              strict: true,
              schema: {
                type: 'object',
                properties: {
                  tasks: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        title: { type: 'string' },
                        description: { type: 'string' },
                      },
                      required: ['title', 'description'],
                      additionalProperties: false,
                    },
                  },
                },
                required: ['tasks'],
                additionalProperties: false,
              },
            },
          },
        }),
        cache: 'no-store',
        signal: AbortSignal.timeout(30000),
      },
    );

    if (!response.ok) {
      return Response.json(
        {
          success: false,
          message:
            response.status === 429
              ? "Le quota de l'IA est atteint. Réessayez plus tard."
              : 'Impossible de générer les tâches.',
        },
        { status: response.status === 429 ? 429 : 502 },
      );
    }

    const result = await response.json();
    const content = result.choices?.[0]?.message?.content;

    const generated = JSON.parse(content || '{}');

    if (!Array.isArray(generated.tasks)) {
      throw new Error('Réponse IA invalide.');
    }

    const tasks: GeneratedTask[] = generated.tasks
      .filter(
        (task: GeneratedTask) =>
          typeof task?.title === 'string' &&
          task.title.trim().length >= 2 &&
          task.title.length <= 200 &&
          typeof task.description === 'string' &&
          task.description.trim().length > 0 &&
          task.description.length <= 1000,
      )
      .slice(0, 5);

    if (tasks.length === 0) {
      throw new Error('Aucune tâche valide.');
    }

    return Response.json({
      success: true,
      data: { tasks },
    });
  } catch {
    return Response.json(
      {
        success: false,
        message: 'Une erreur est survenue pendant la génération.',
      },
      { status: 500 },
    );
  }
}