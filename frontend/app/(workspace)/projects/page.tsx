import ProjectCard from '@/components/projects/ProjectCard';
import { getProjects, type Project } from '@/lib/projects';
import CreateProjectButton from '@/components/projects/CreateProjectButton';
import { getCurrentUser } from '@/lib/auth';

export const instant = false;

export default async function ProjectsPage() {
  const user = await getCurrentUser();
  let projects: Project[] = [];
  let error = false;

  try {
    projects = await getProjects();
  } catch {
    error = true;
  }

  return (
    <section>
      <div className="mb-8 flex flex-col items-start gap-4 sm:mb-14 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-medium">Mes projets</h1>

          <p className="mt-3 text-base">Gérez vos projets</p>
        </div>

        <CreateProjectButton currentUserId={user?.id} />
      </div>

      {error ? (
        <p role="alert" className="text-sm text-red-700">
          Impossible de récupérer vos projets.
        </p>
      ) : projects.length === 0 ? (
        <p className="py-16 text-center text-gray-600">Vous n&apos;avez pas encore de projet.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </section>
  );
}
