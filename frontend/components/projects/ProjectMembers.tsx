import Avatar from '@/components/ui/Avatar';
import type { Project } from '@/lib/projects';

export default function ProjectMembers({ project }: { project: Project }) {
  const members = project.members.filter((member) => member.userId !== project.ownerId);

  return (
    <section
      aria-label="Contributeurs du projet"
      className="flex flex-wrap items-center justify-between gap-4 rounded-md bg-[#F3F4F6] px-4 py-4 sm:gap-5 sm:px-8"
    >
      <div className="flex items-center gap-3">
        <h2 className="text-sm font-semibold">Contributeurs</h2>

        <span className="text-xs text-gray-600">
          {members.length + 1} {members.length === 0 ? 'personne' : 'personnes'}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div title={project.owner.name || project.owner.email} className="flex items-center gap-2">
          <Avatar name={project.owner.name} email={project.owner.email} size="small" />

          <span className="sr-only">{project.owner.name || project.owner.email}</span>

          <span className="rounded-full bg-[#FFE8D9] px-3 py-1 text-xs text-[#9A3D00]">
            Propriétaire
          </span>
        </div>

        {members.map((member) => (
          <div key={member.id} className="flex max-w-full min-w-0 items-center gap-2">
            <Avatar name={member.user.name} email={member.user.email} size="small" variant="gray" />

            <span className="rounded-full bg-gray-200 px-3 py-1 text-xs wrap-anywhere text-gray-700">
              {member.user.name || member.user.email}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
