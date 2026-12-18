import { connection } from 'next/server';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { getAssignedTasks, type DashboardTask } from '@/lib/dashboard';
import CreateProjectButton from '@/components/projects/CreateProjectButton';
import DashboardViews from '@/components/dashboard/DashboardViews';

export const instant = false;

export default async function DashboardPage() {
  await connection();

  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  let tasks: DashboardTask[] = [];
  let error = false;

  try {
    tasks = await getAssignedTasks();
  } catch {
    error = true;
  }

  const currentMonth = new Date().toISOString().slice(0, 7);

  return (
    <section>
      <div className="mb-8 flex flex-col items-start gap-4 sm:mb-10 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-medium">Tableau de bord</h1>

          <p className="mt-3 text-base">
            Bonjour {user.name || user.email}, voici un aperçu de vos projets et tâches
          </p>
        </div>

        <CreateProjectButton currentUserId={user.id} />
      </div>

      {error ? (
        <p role="alert" className="text-sm text-red-700">
          Impossible de récupérer vos tâches assignées.
        </p>
      ) : (
        <DashboardViews tasks={tasks} currentMonth={currentMonth} />
      )}
    </section>
  );
}
