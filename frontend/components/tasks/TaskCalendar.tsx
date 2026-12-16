'use client';

import { useState } from 'react';
import TaskCard from '@/components/tasks/TaskCard';
import type { Task } from '@/lib/tasks';
import type { User } from '@/lib/auth';

const weekdays = ['Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Sam.', 'Dim.'];

function addDays(date: string, days: number) {
  const result = new Date(`${date}T00:00:00Z`);

  result.setUTCDate(result.getUTCDate() + days);

  return result.toISOString().slice(0, 10);
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${date}T00:00:00Z`));
}

type TaskCalendarProps = {
  tasks: Task[];
  today: string;
  search: string;
  members: User[];
  canEdit: boolean;
  currentUser: User;
};

export default function TaskCalendar({
  tasks,
  today,
  search,
  members,
  canEdit,
  currentUser,
}: TaskCalendarProps) {
  const isSearching = search.trim().length > 0;

  const matchingDate = isSearching
    ? tasks.find((task) => task.dueDate)?.dueDate?.slice(0, 10)
    : undefined;

  const [startDate, setStartDate] = useState(matchingDate || today);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const days = Array.from({ length: 30 }, (_, index) => addDays(startDate, index));

  const endDate = addDays(startDate, 29);

  // Positionne le premier jour dans la bonne colonne.
  const firstDay = (new Date(`${startDate}T00:00:00Z`).getUTCDay() + 6) % 7;

  const selectedTasks = tasks.filter((task) => task.dueDate?.slice(0, 10) === selectedDate);

  const tasksWithoutDeadline = tasks.filter((task) => !task.dueDate).length;

  function changePeriod(date: string) {
    setStartDate(date);
    setSelectedDate(null);
  }

  return (
    <div>
      {/* Navigation du calendrier */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h3 className="text-sm font-semibold">
          {formatDate(startDate)} — {formatDate(endDate)}
        </h3>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => changePeriod(today)}
            className="cursor-pointer rounded-md border border-gray-200 px-4 py-2 text-xs hover:bg-gray-100"
          >
            Aujourd&apos;hui
          </button>

          <input
            type="date"
            aria-label="Début de la période"
            value={startDate}
            onChange={(event) => {
              if (event.target.value) {
                changePeriod(event.target.value);
              }
            }}
            className="rounded-md border border-gray-200 px-3 py-2 text-xs"
          />

          <button
            type="button"
            aria-label="30 jours précédents"
            onClick={() => changePeriod(addDays(startDate, -30))}
            className="h-9 w-9 cursor-pointer rounded-md border border-gray-200 hover:bg-gray-100"
          >
            ←
          </button>

          <button
            type="button"
            aria-label="30 jours suivants"
            onClick={() => changePeriod(addDays(startDate, 30))}
            className="h-9 w-9 cursor-pointer rounded-md border border-gray-200 hover:bg-gray-100"
          >
            →
          </button>
        </div>
      </div>

      {/* Grille du calendrier */}
      <div className="overflow-x-auto">
        <div className="grid min-w-[640px] grid-cols-7 overflow-hidden rounded-lg border border-gray-200">
          {weekdays.map((day) => (
            <div
              key={day}
              className="border-b border-gray-200 bg-[#F9FAFB] py-3 text-center text-xs font-medium text-gray-600"
            >
              {day}
            </div>
          ))}

          {Array.from({ length: firstDay }, (_, index) => (
            <div
              key={`empty-${index}`}
              aria-hidden="true"
              className="min-h-20 border-r border-b border-gray-200 bg-[#F9FAFB]"
            />
          ))}

          {days.map((day) => {
            const dayTasks = tasks.filter((task) => task.dueDate?.slice(0, 10) === day);

            const isToday = day === today;
            const isSelected = day === selectedDate;

            return (
              <button
                key={day}
                type="button"
                aria-label={`${formatDate(day)}, ${dayTasks.length} tâche(s)`}
                aria-pressed={isSelected}
                onClick={() => setSelectedDate(day)}
                className={`flex min-h-20 min-w-0 cursor-pointer flex-col gap-1.5 border-r border-b border-gray-200 p-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-[#D45500] ${
                  isSelected ? 'bg-[#FFE8D9]' : 'bg-white hover:bg-[#F9FAFB]'
                }`}
              >
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-xs ${
                    isSelected
                      ? 'bg-[#111111] text-white'
                      : isToday
                        ? 'bg-[#FFE8D9] font-semibold text-[#D45500]'
                        : 'text-gray-700'
                  }`}
                >
                  {Number(day.slice(8, 10))}
                </span>

                {dayTasks.slice(0, 2).map((task) => {
                  const isOverdue =
                    day < today && task.status !== 'DONE' && task.status !== 'CANCELLED';

                  return (
                    <span
                      key={task.id}
                      title={task.title}
                      className={`w-full truncate rounded px-2 py-1 text-[10px] ${
                        isOverdue ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {task.title}
                    </span>
                  );
                })}

                {dayTasks.length > 2 && (
                  <span className="text-[10px] text-gray-600">
                    + {dayTasks.length - 2} autre(s)
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {tasksWithoutDeadline > 0 && (
        <p className="mt-4 text-xs text-gray-600">
          {tasksWithoutDeadline} tâche
          {tasksWithoutDeadline > 1 ? 's' : ''} sans échéance.
        </p>
      )}

      {/* Tâches du jour sélectionné */}
      {(selectedDate || isSearching) && (
        <div className="mt-8">
          <h3 className="mb-4 text-sm font-semibold">
            {selectedDate
              ? `Échéances du ${formatDate(selectedDate)}`
              : `Résultats de recherche (${tasks.length})`}
          </h3>

          <div className="flex flex-col gap-4">
            {(selectedDate ? selectedTasks : tasks).length > 0 ? (
              (selectedDate ? selectedTasks : tasks).map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  members={members}
                  canEdit={canEdit}
                  currentUser={currentUser}
                />
              ))
            ) : (
              <p role="status" className="rounded-md bg-[#F9FAFB] p-5 text-sm text-gray-600">
                {selectedDate
                  ? 'Aucune tâche prévue pour cette journée.'
                  : 'Aucune tâche ne correspond à votre recherche.'}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
