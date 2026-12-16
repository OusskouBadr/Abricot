import type { TaskStatus } from '@/lib/tasks';

export const taskStatusLabels = {
  TODO: 'À faire',
  IN_PROGRESS: 'En cours',
  DONE: 'Terminée',
  CANCELLED: 'Annulée',
};

const statusColors = {
  TODO: 'bg-[#FEE2E2] text-[#B91C1C]',
  IN_PROGRESS: 'bg-[#FEF3C7] text-[#92400E]',
  DONE: 'bg-[#D1FAE5] text-[#047857]',
  CANCELLED: 'bg-gray-200 text-gray-700',
};

export default function TaskStatusBadge({ status }: { status: TaskStatus }) {
  return (
    <span className={`rounded-full px-3 py-1 text-xs ${statusColors[status]}`}>
      {taskStatusLabels[status]}
    </span>
  );
}
