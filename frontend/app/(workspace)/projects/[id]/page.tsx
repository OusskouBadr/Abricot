import Image from 'next/image';
import Link from 'next/link';
import { getProject, type ProjectDetails } from '@/lib/projects';
import { getTasks, type Task } from '@/lib/tasks';
import { getCurrentUser } from '@/lib/auth';
import { redirect } from 'next/navigation';
import ProjectMembers from '@/components/projects/ProjectMembers';
import EditProjectButton from '@/components/projects/EditProjectButton';
import GenerateTasksButton from '@/components/tasks/GenerateTasksButton';
import TaskList from '@/components/tasks/TaskList';
import CreateTaskButton from '@/components/tasks/CreateTaskButton';
import { connection } from 'next/server';

export const instant = false;

type ProjectPageProps = {
  params: Promise<{ id: string }>;
};

export default async function ProjectDetailsPage({ params }: ProjectPageProps) {
  await connection();

  const { id } = await params;
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    redirect('/login');
  }

  let project: ProjectDetails;

  try {
    project = await getProject(id);
  } catch {
    return (
      <section>
        <p role="alert" className="mb-5 text-sm text-red-700">
          Ce projet est introuvable, inaccessible ou temporairement indisponible.
        </p>

        <Link href="/projects" className="text-sm text-[#D45500] underline">
          Retour aux projets
        </Link>
      </section>
    );
  }

  const isAdmin = project.userRole === 'ADMIN';

  // Liste des collaborateurs pouvant être assignés aux tâches.
  const projectMembers = [
    project.owner,
    ...project.members
      .filter((member) => member.userId !== project.ownerId)
      .map((member) => member.user),
  ];

  let tasks: Task[] = [];
  let tasksError = false;

  try {
    tasks = await getTasks(id);
  } catch {
    tasksError = true;
  }

  return (
    <section className="flex flex-col gap-8">
      {/* Informations et actions du projet */}
      <div className="flex items-start gap-3 sm:gap-5">
        <Link
          href="/projects"
          aria-label="Retour aux projets"
          className="relative h-10 w-10 shrink-0 rounded-lg focus-visible:outline-2 focus-visible:outline-[#D45500] sm:h-[57px] sm:w-[57px]"
        >
          <Image
            src="/icons/arrow-left.svg"
            alt=""
            fill
            sizes="(min-width: 640px) 57px, 40px"
            className="object-contain"
          />
        </Link>

        <div className="flex min-w-0 flex-1 flex-col items-start gap-4 sm:flex-row sm:flex-wrap sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-4">
              <h1 className="text-xl font-medium wrap-anywhere sm:text-2xl">{project.name}</h1>

              {isAdmin && <EditProjectButton project={project} />}
            </div>

            <p className="mt-2 text-sm text-gray-600">{project.description}</p>
          </div>
        <div className="flex flex-wrap items-center gap-3">
          <CreateTaskButton
            projectId={project.id}
            members={projectMembers}
          />

          <GenerateTasksButton
            projectId={project.id}
            members={projectMembers}
          />
        </div>
        </div>
      </div>

      {/* Contributeurs du projet */}
      <ProjectMembers project={project} />

      {/* Affichage des tâches */}
      {tasksError ? (
        <p role="alert" className="text-sm text-red-700">
          Impossible de récupérer les tâches du projet.
        </p>
      ) : (
        <TaskList
          tasks={tasks}
          members={projectMembers}
          canEdit={isAdmin}
          currentUser={currentUser}
        />
      )}
    </section>
  );
}
