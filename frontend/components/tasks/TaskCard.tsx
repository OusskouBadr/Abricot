import Image from 'next/image';
import Avatar from '@/components/ui/Avatar';
import TaskStatusBadge from '@/components/tasks/TaskStatusBadge';
import TaskActions from '@/components/tasks/TaskActions';
import TaskCommentForm from '@/components/tasks/TaskCommentForm';
import type { Task } from '@/lib/tasks';
import type { User } from '@/lib/auth';

function formatDate(date: string) {
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  }).format(new Date(date));
}

function formatCommentDate(date: string) {
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Europe/Paris',
  })
    .format(new Date(date))
    .replace(' à ', ', ');
}

type TaskCardProps = {
  task: Task;
  members: User[];
  canEdit: boolean;
  currentUser: User;
};

export default function TaskCard({ task, members, canEdit, currentUser }: TaskCardProps) {
  return (
    <article
      id={`task-${task.id}`}
      className="scroll-mt-8 rounded-lg border border-gray-200 bg-white px-8 py-6"
    >
      {/* Informations et actions de la tâche */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="font-semibold">{task.title}</h3>

            <TaskStatusBadge status={task.status} />
          </div>

          <p className="mt-2 text-sm text-gray-600">{task.description || 'Aucune description'}</p>
        </div>

        <TaskActions task={task} members={members} canEdit={canEdit} />
      </div>

      {/* Échéance */}
      <div className="mt-6 flex items-center gap-2 text-xs">
        <span className="text-gray-600">Échéance :</span>

        {task.dueDate ? (
          <>
            <Image src="/icons/calendar.svg" alt="" width={15} height={17} className="grayscale" />

            <time dateTime={task.dueDate}>{formatDate(task.dueDate)}</time>
          </>
        ) : (
          <span>Aucune échéance</span>
        )}
      </div>

      {/* Utilisateurs assignés */}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <span className="text-xs text-gray-600">Assigné à :</span>

        {task.assignees.length === 0 && <span className="text-xs text-gray-600">Personne</span>}

        {task.assignees.map(({ id, user }) => (
          <div key={id} className="flex items-center gap-2">
            <Avatar name={user.name} email={user.email} size="small" variant="gray" />

            <span className="rounded-full bg-gray-200 px-3 py-1 text-xs text-gray-700">
              {user.name || user.email}
            </span>
          </div>
        ))}
      </div>

      {/* Commentaires dépliables */}
      <details className="group mt-6 border-t border-gray-200 pt-4">
        <summary className="flex cursor-pointer list-none items-center justify-between text-sm [&::-webkit-details-marker]:hidden">
          Commentaires ({task.comments.length})
          <span
            aria-hidden="true"
            className="mr-1 h-2.5 w-2.5 rotate-45 border-r border-b border-gray-600 transition-transform group-open:rotate-[225deg]"
          />
        </summary>

        <div className="mt-5 flex flex-col gap-5">
          {task.comments.map((comment) => (
            <div key={comment.id} className="flex items-start gap-3">
              <Avatar
                name={comment.author.name}
                email={comment.author.email}
                size="small"
                variant={comment.author.id === currentUser.id ? 'orange' : 'gray'}
              />

              <div className="min-w-0 flex-1 rounded-xl bg-[#F3F4F6] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-medium">
                    {comment.author.name || comment.author.email}
                  </p>

                  <time dateTime={comment.createdAt} className="text-xs text-gray-500">
                    {formatCommentDate(comment.createdAt)}
                  </time>
                </div>

                <p className="mt-4 text-sm whitespace-pre-wrap text-gray-700">{comment.content}</p>
              </div>
            </div>
          ))}

          <TaskCommentForm projectId={task.projectId} taskId={task.id} currentUser={currentUser} />
        </div>
      </details>
    </article>
  );
}
