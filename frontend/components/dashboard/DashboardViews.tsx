'use client';

import { useState } from 'react';
import Image from 'next/image';
import DashboardTaskCard from '@/components/dashboard/DashboardTaskCard';
import DashboardProjects from '@/components/dashboard/DashboardProjects';
import type { DashboardTask } from '@/lib/dashboard';

type DashboardViewsProps = {
  tasks: DashboardTask[];
  currentMonth: string;
};

const views = [
  {
    id: 'list',
    label: 'Liste',
    icon: '/icons/tasks.svg',
  },
  {
    id: 'kanban',
    label: 'Kanban',
    icon: '/icons/calendar.svg',
  },
  {
    id: 'projects',
    label: 'Projets',
    icon: '/icons/folder.svg',
  },
] as const;

const kanbanColumns = [
  { status: 'TODO', label: 'À faire' },
  { status: 'IN_PROGRESS', label: 'En cours' },
  { status: 'DONE', label: 'Terminées' },
] as const;

export default function DashboardViews({
  tasks,
  currentMonth,
}: DashboardViewsProps) {
  const [view, setView] = useState<'list' | 'kanban' | 'projects'>('list');
  const [search, setSearch] = useState('');

  const query = search.trim().toLowerCase();

  // Recherche des tâches assignées.
  const filteredTasks = tasks.filter(
    (task) =>
      task.title.toLowerCase().includes(query) ||
      (task.description || '').toLowerCase().includes(query),
  );

  // Le Kanban affiche les tâches du mois courant.
  const monthlyTasks = tasks.filter((task) =>
    task.dueDate?.startsWith(currentMonth),
  );

  return (
    <div className="min-w-0">
      {/* Changement de vue */}
      <div className="mb-6 grid grid-cols-3 gap-2 sm:mb-8 sm:flex sm:items-center">
        {views.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setView(item.id)}
            aria-pressed={view === item.id}
            className={`flex min-w-0 cursor-pointer items-center justify-center gap-2 rounded-md px-2 py-3 text-xs text-[#D3590B] transition-colors focus-visible:outline-2 focus-visible:outline-[#D3590B] sm:px-4 ${
              view === item.id
                ? 'bg-[#FFE8D9]'
                : 'bg-white hover:bg-[#FFF4EB]'
            }`}
          >
            <span className="relative h-4 w-4 shrink-0">
              <Image
                src={item.icon}
                alt=""
                fill
                sizes="16px"
                className="object-contain"
              />
            </span>

            {item.label}
          </button>
        ))}
      </div>

      {/* Vue Liste */}
      {view === 'list' ? (
        <section className="min-w-0 rounded-lg border border-gray-200 bg-white p-3 sm:p-5 lg:p-8">
          <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold">
                Mes tâches assignées
              </h2>

              <p className="mt-1 text-sm text-gray-600">
                Par ordre de priorité
              </p>
            </div>

            {/* Recherche */}
            <div className="relative w-full sm:max-w-[320px]">
              <input
                type="search"
                aria-label="Rechercher une tâche"
                placeholder="Rechercher une tâche"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="h-12 w-full rounded-md border border-gray-200 px-4 pr-10 text-sm outline-none focus:border-[#D45500]"
              />

              <span className="pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2">
                <Image
                  src="/icons/search.svg"
                  alt=""
                  fill
                  sizes="16px"
                  className="object-contain"
                />
              </span>
            </div>
          </div>

          {/* Liste des tâches assignées */}
          {filteredTasks.length === 0 ? (
            <p className="py-12 text-center text-sm text-gray-600">
              {query
                ? 'Aucune tâche ne correspond à votre recherche.'
                : 'Aucune tâche ne vous est assignée.'}
            </p>
          ) : (
            <div className="flex flex-col gap-4">
              {filteredTasks.map((task) => (
                <DashboardTaskCard
                  key={task.id}
                  task={task}
                />
              ))}
            </div>
          )}
        </section>
      ) : view === 'projects' ? (
        /* Vue Projets */
        <DashboardProjects tasks={tasks} />
      ) : (
        /* Vue Kanban */
        <section
          aria-label="Tâches du mois"
          className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-3 lg:gap-6"
        >
          {kanbanColumns.map((column) => {
            const columnTasks = monthlyTasks.filter(
              (task) => task.status === column.status,
            );

            return (
              <div
                key={column.status}
                className="min-w-0 rounded-lg border border-gray-200 bg-white p-3 sm:p-5"
              >
                {/* En-tête de la colonne */}
                <div className="mb-6 flex items-center gap-3 lg:mb-8">
                  <h2 className="font-semibold">
                    {column.label}
                  </h2>

                  <span className="rounded-full bg-gray-200 px-3 py-1 text-xs text-gray-600">
                    {columnTasks.length}
                  </span>
                </div>

                {/* Tâches de la colonne */}
                <div className="flex flex-col gap-4">
                  {columnTasks.length === 0 ? (
                    <p className="py-10 text-center text-sm text-gray-500">
                      Aucune tâche
                    </p>
                  ) : (
                    columnTasks.map((task) => (
                      <DashboardTaskCard
                        key={task.id}
                        task={task}
                        compact
                      />
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}