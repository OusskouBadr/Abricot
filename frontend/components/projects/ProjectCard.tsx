import Link from 'next/link';
import Avatar from '@/components/ui/Avatar';
import { getProject, type Project } from '@/lib/projects';
import Image from 'next/image';

export default async function ProjectCard({ project }: { project: Project }) {
  const members = project.members.filter((member) => member.userId !== project.ownerId);

  let totalTasks = project._count.tasks;
  let completedTasks = 0;
  let progress: number | null = 0;

  // Récupère les statuts des tâches pour calculer la progression.
  if (totalTasks > 0) {
    try {
      const details = await getProject(project.id);

      totalTasks = details.tasks.length;

      completedTasks = details.tasks.filter((task) => task.status === 'DONE').length;

      progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    } catch {
      progress = null;
    }
  }

  return (
    <Link
      href={`/projects/${project.id}`}
      className="flex min-h-[280px] min-w-0 flex-col justify-between gap-6 rounded-lg border border-gray-200 bg-white p-5 transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D45500] lg:min-h-[340px] lg:p-6 xl:p-8"
    >
      {/* Informations du projet */}
      <div>
        <h2 className="text-lg font-medium wrap-anywhere">{project.name}</h2>

        <p className="mt-2 line-clamp-3 text-sm text-gray-600">
          {project.description || 'Aucune description'}
        </p>
      </div>

      {/* Progression des tâches */}
      <div>
        {progress !== null ? (
          <>
            <div className="mb-3 flex justify-between text-xs text-gray-600">
              <span>Progression</span>
              <span>{progress}%</span>
            </div>

            <div
              role="progressbar"
              aria-label="Progression du projet"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
              className="h-1.5 overflow-hidden rounded-full bg-gray-200"
            >
              <div className="h-full rounded-full bg-[#D45500]" style={{ width: `${progress}%` }} />
            </div>

            <p className="mt-3 text-xs text-gray-600">
              {completedTasks}/{totalTasks} tâches terminées
            </p>
          </>
        ) : (
          <p className="text-xs text-gray-600">Progression indisponible</p>
        )}
      </div>

      {/* Équipe du projet */}
      <div>
        <p className="mb-3 flex items-center gap-2 text-xs text-gray-600">
          <span className="relative h-4 w-4 shrink-0">
            <Image src="/icons/team.svg" alt="" fill sizes="16px" className="object-contain" />
          </span>
          Équipe ({members.length + 1})
        </p>

        <div className="flex flex-wrap items-center gap-1">
          <span title={project.owner.name || project.owner.email}>
            <Avatar name={project.owner.name} email={project.owner.email} size="small" />
            <span className="sr-only">{project.owner.name || project.owner.email}</span>
          </span>

          <span className="rounded-full bg-[#FFE8D9] px-3 py-1 text-xs text-[#9A3D00]">
            Propriétaire
          </span>

          {members.map((member) => (
            <span key={member.id} title={member.user.name || member.user.email}>
              <Avatar
                name={member.user.name}
                email={member.user.email}
                size="small"
                variant="gray"
              />

              <span className="sr-only">{member.user.name || member.user.email}</span>
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}
