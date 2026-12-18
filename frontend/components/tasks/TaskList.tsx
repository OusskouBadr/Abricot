'use client';

import { useState } from 'react';
import Image from 'next/image';
import TaskCard from '@/components/tasks/TaskCard';
import TaskCalendar from '@/components/tasks/TaskCalendar';
import { taskStatusLabels } from '@/components/tasks/TaskStatusBadge';
import type { Task } from '@/lib/tasks';
import type { User } from '@/lib/auth';

const priorityOrder = {
  URGENT: 4,
  HIGH: 3,
  MEDIUM: 2,
  LOW: 1,
};

type TaskListProps = {
  tasks: Task[];
  members: User[];
  canEdit: boolean;
  currentUser: User;
};

export default function TaskList({
  tasks,
  members,
  canEdit,
  currentUser,
}: TaskListProps) {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [calendarDate, setCalendarDate] = useState<string | null>(null);

  function openCalendar() {
    if (calendarDate) return;

    const now = new Date();

    const today = new Date(
      Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()),
    );

    setCalendarDate(today.toISOString().slice(0, 10));
  }

  // Filtrage et classement des tâches par priorité.
  const filteredTasks = tasks
    .filter((task) => {
      const query = search.trim().toLowerCase();

      const matchesSearch =
        task.title.toLowerCase().includes(query) ||
        (task.description || '').toLowerCase().includes(query);

      const matchesStatus = !status || task.status === status;

      return matchesSearch && matchesStatus;
    })
    .sort(
      (a, b) =>
        priorityOrder[b.priority] - priorityOrder[a.priority] ||
        b.createdAt.localeCompare(a.createdAt),
    );

  return (
    <section className="rounded-lg border border-gray-200 bg-white p-8">
      <div className="mb-10 flex flex-wrap items-center justify-between gap-5">
        <div>
          <h2 className="text-lg font-semibold">Tâches</h2>

          <p className="mt-1 text-sm text-gray-600">
            {calendarDate
              ? 'Par date d’échéance'
              : 'Par ordre de priorité'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {/* Changement de vue */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-pressed={!calendarDate}
              onClick={() => setCalendarDate(null)}
              className={`flex cursor-pointer items-center gap-2 rounded-md px-4 py-3 text-xs text-[#D3590B] transition-colors focus-visible:outline-2 focus-visible:outline-[#D3590B] ${
                !calendarDate
                  ? 'bg-[#FFE8D9]'
                  : 'bg-white hover:bg-[#FFF4EB]'
              }`}
            >
              <span className="relative h-4 w-4 shrink-0">
                <Image
                  src="/icons/tasks.svg"
                  alt=""
                  fill
                  sizes="16px"
                  className="object-contain"
                />
              </span>

              Liste
            </button>

            <button
              type="button"
              aria-pressed={!!calendarDate}
              onClick={openCalendar}
              className={`flex cursor-pointer items-center gap-2 rounded-md px-4 py-3 text-xs text-[#D3590B] transition-colors focus-visible:outline-2 focus-visible:outline-[#D3590B] ${
                calendarDate
                  ? 'bg-[#FFE8D9]'
                  : 'bg-white hover:bg-[#FFF4EB]'
              }`}
            >
              <span className="relative h-4 w-4 shrink-0">
                <Image
                  src="/icons/calendar.svg"
                  alt=""
                  fill
                  sizes="16px"
                  className="object-contain"
                />
              </span>

              Calendrier
            </button>
          </div>

          {/* Filtre par statut */}
          <select
            aria-label="Filtrer par statut"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="h-12 cursor-pointer rounded-md border border-gray-200 bg-white px-4 text-xs text-gray-600 focus-visible:outline-2 focus-visible:outline-[#D45500]"
          >
            <option value="">Statut</option>

            <option value="TODO">{taskStatusLabels.TODO}</option>

            <option value="IN_PROGRESS">
              {taskStatusLabels.IN_PROGRESS}
            </option>

            <option value="DONE">{taskStatusLabels.DONE}</option>

            {tasks.some((task) => task.status === 'CANCELLED') && (
              <option value="CANCELLED">
                {taskStatusLabels.CANCELLED}
              </option>
            )}
          </select>

          {/* Recherche par titre ou description */}
          <div className="relative">
            <input
              type="search"
              aria-label="Rechercher une tâche"
              placeholder="Rechercher une tâche"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="h-12 w-full rounded-md border border-gray-200 py-3 pr-10 pl-4 text-xs focus-visible:outline-2 focus-visible:outline-[#D45500] sm:w-64"
            />

            <Image
              src="/icons/search.svg"
              alt=""
              width={14}
              height={14}
              className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2"
            />
          </div>
        </div>
      </div>

      {/* Affichage de la vue sélectionnée */}
      {calendarDate ? (
        <TaskCalendar
          key={`${search.trim().toLowerCase()}-${status}`}
          tasks={filteredTasks}
          today={calendarDate}
          search={search}
          members={members}
          canEdit={canEdit}
          currentUser={currentUser}
        />
      ) : (
        <div className="flex flex-col gap-4">
          {filteredTasks.length === 0 ? (
            <p
              role="status"
              className="py-12 text-center text-sm text-gray-600"
            >
              {tasks.length === 0
                ? 'Ce projet ne contient aucune tâche.'
                : 'Aucune tâche ne correspond à votre recherche.'}
            </p>
          ) : (
            filteredTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                members={members}
                canEdit={canEdit}
                currentUser={currentUser}
              />
            ))
          )}
        </div>
      )}
    </section>
  );
}