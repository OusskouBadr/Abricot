import Image from 'next/image';
import Link from 'next/link';
import type { DashboardTask } from '@/lib/dashboard';

type DashboardProjectsProps = {
  tasks: DashboardTask[];
};

type AssignedProject = {
  id: string;
  name: string;
  description: string | null;
  tasks: DashboardTask[];
};

// Récupération de l'échéance la plus proche parmi les tâches restantes.
function getNextDeadline(tasks: DashboardTask[]) {
  return (
    tasks
      .filter((task) => task.status !== 'DONE' && task.status !== 'CANCELLED' && task.dueDate)
      .map((task) => task.dueDate!)
      .sort()[0] || null
  );
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  });
}

export default function DashboardProjects({ tasks }: DashboardProjectsProps) {
  const projects = new Map<string, AssignedProject>();

  // Regroupement des tâches assignées par projet.
  tasks.forEach((task) => {
    const existingProject = projects.get(task.projectId);

    if (existingProject) {
      existingProject.tasks.push(task);
    } else {
      projects.set(task.projectId, {
        id: task.projectId,
        name: task.project.name,
        description: task.project.description,
        tasks: [task],
      });
    }
  });

  // Classement des projets par échéance la plus urgente.
  const sortedProjects = Array.from(projects.values()).sort((a, b) =>
    (getNextDeadline(a.tasks) || '9999').localeCompare(getNextDeadline(b.tasks) || '9999'),
  );

  return (
    <section className="min-w-0 rounded-lg border border-gray-200 bg-white p-3 sm:p-5 lg:p-8">
      <div className="mb-6 sm:mb-8">
        <h2 className="text-lg font-semibold">Mes projets</h2>

        <p className="mt-1 text-sm text-gray-600">Par ordre d’urgence</p>
      </div>

      {sortedProjects.length === 0 ? (
        <p className="py-12 text-center text-sm text-gray-600">
          Vous ne possédez aucune tâche assignée dans un projet.
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          {sortedProjects.map((project) => {
            const remainingTasks = project.tasks.filter(
              (task) => task.status !== 'DONE' && task.status !== 'CANCELLED',
            ).length;

            const nextDeadline = getNextDeadline(project.tasks);

            return (
              <article
                key={project.id}
                className="flex min-w-0 flex-col gap-5 rounded-lg border border-gray-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="relative h-5 w-5 shrink-0">
                      <Image
                        src="/icons/folder.svg"
                        alt=""
                        fill
                        sizes="20px"
                        className="object-contain"
                      />
                    </span>
                    <h3 className="font-semibold wrap-anywhere">{project.name}</h3>
                  </div>

                  <p className="mt-2 text-sm wrap-anywhere text-gray-600">
                    {project.description || 'Aucune description'}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-gray-600">
                    <span className="flex items-center gap-1">
                      <Image
                        src="/icons/tasks.svg"
                        alt=""
                        width={16}
                        height={16}
                        className="grayscale"
                      />
                      {project.tasks.length} tâche(s) assignée(s)
                    </span>

                    <span className="border-l border-gray-300 pl-3">
                      {remainingTasks} restante(s)
                    </span>

                    {nextDeadline && (
                      <span className="flex items-center gap-1 border-l border-gray-300 pl-3">
                        <span className="relative h-4 w-4 shrink-0">
                          <Image
                            src="/icons/calendar.svg"
                            alt=""
                            fill
                            sizes="16px"
                            className="object-contain grayscale"
                          />
                        </span>
                        <time dateTime={nextDeadline}>{formatDate(nextDeadline)}</time>
                      </span>
                    )}
                  </div>
                </div>

                <Link
                  href={`/projects/${project.id}`}
                  aria-label={`Voir le projet ${project.name}`}
                  className="inline-flex min-h-[50px] min-w-[100px] shrink-0 items-center justify-center rounded-[10px] bg-[#1F1F1F] px-8 py-3 text-sm text-white transition-colors hover:bg-[#383838] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D45500]"
                >
                  Voir
                </Link>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
