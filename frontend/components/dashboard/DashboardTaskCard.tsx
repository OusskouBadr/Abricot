import Image from 'next/image';
import Link from 'next/link';
import TaskStatusBadge from '@/components/tasks/TaskStatusBadge';
import type { DashboardTask } from '@/lib/dashboard';

type DashboardTaskCardProps = {
  task: DashboardTask;
  compact?: boolean;
};

function formatDate(date: string) {
  return new Date(date).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  });
}

function CardIcon({ src }: { src: string }) {
  return (
    <span className="relative h-4 w-4 shrink-0">
      <Image src={src} alt="" fill sizes="16px" className="object-contain grayscale" />
    </span>
  );
}

export default function DashboardTaskCard({ task, compact = false }: DashboardTaskCardProps) {
  return (
    <article
      className={`grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-start rounded-lg border border-gray-200 bg-white ${
        compact ? 'gap-x-3 gap-y-2 p-4 xl:px-7 xl:py-5' : 'gap-x-4 gap-y-2 p-4 sm:p-6'
      }`}
    >
      <h3 className="min-w-0 font-semibold wrap-anywhere">{task.title}</h3>

      <div className="justify-self-end whitespace-nowrap">
        <TaskStatusBadge status={task.status} />
      </div>

      <p
        className={`col-span-2 text-sm wrap-anywhere text-gray-600 ${
          compact ? '' : 'sm:col-span-1'
        }`}
      >
        {task.description}
      </p>

      {/* Informations de la tâche */}
      <div
        className={`flex min-w-0 flex-wrap items-center gap-2 text-xs text-gray-500 ${
          compact
            ? 'col-span-2 mt-4'
            : 'col-span-2 mt-2 sm:col-span-1 sm:col-start-1 sm:self-center'
        }`}
      >
        <span
          className={`flex max-w-full min-w-0 items-center gap-1 ${
            compact ? 'min-w-[80px] flex-1' : ''
          }`}
        >
          <CardIcon src="/icons/folder.svg" />

          <span title={task.project.name} className={compact ? 'truncate' : 'wrap-anywhere'}>
            {task.project.name}
          </span>
        </span>

        <span className="flex shrink-0 items-center gap-1 border-l border-gray-300 pl-2">
          <CardIcon src="/icons/calendar.svg" />

          {task.dueDate ? (
            <time dateTime={task.dueDate}>{formatDate(task.dueDate)}</time>
          ) : (
            'Sans échéance'
          )}
        </span>

        <span
          className="flex shrink-0 items-center gap-1 border-l border-gray-300 pl-2"
          aria-label={`${task.comments.length} commentaires`}
        >
          <CardIcon src="/icons/comment.svg" />
          {task.comments.length}
        </span>
      </div>

        <Link
        href={`/projects/${task.projectId}#task-${task.id}`}
        aria-label={`Voir la tâche ${task.title}`}
        className={`inline-flex min-h-[50px] min-w-[100px] items-center justify-center rounded-[10px] bg-[#1F1F1F] px-8 py-3 text-center text-sm text-white transition-colors hover:bg-[#383838] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D45500] ${
            compact
            ? 'col-span-2 mt-4 justify-self-stretch sm:justify-self-start'
            : 'col-span-2 mt-2 justify-self-stretch sm:col-span-1 sm:col-start-2 sm:justify-self-end'
        }`}
        >
        Voir
        </Link>
    </article>
  );
}
