import Image from 'next/image';
import Link from 'next/link';
import { getProject, type ProjectDetails } from '@/lib/projects';
import { getTasks, type Task } from '@/lib/tasks';
import { getCurrentUser } from '@/lib/auth';
import { redirect } from 'next/navigation';
import ProjectMembers from '@/components/projects/ProjectMembers';
import EditProjectButton from '@/components/projects/EditProjectButton';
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
      <div className="flex items-start gap-5">
        <Link
          href="/projects"
          aria-label="Retour aux projets"
          className="shrink-0 rounded-lg focus-visible:outline-2 focus-visible:outline-[#D45500]"
        >
          <Image src="/icons/arrow-left.svg" alt="" width={57} height={57} />
        </Link>

        <div className="flex flex-1 flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-4">
              <h1 className="text-2xl font-medium">{project.name}</h1>

              {isAdmin && <EditProjectButton project={project} />}
            </div>

            <p className="mt-2 text-sm text-gray-600">{project.description}</p>
          </div>

          <div className="flex items-center gap-3">
            <CreateTaskButton projectId={project.id} members={projectMembers} />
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
