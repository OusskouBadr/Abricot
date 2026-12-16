'use client';

import { useState } from 'react';
import Button from '@/components/ui/Button';
import TaskFormModal from '@/components/tasks/TaskFormModal';
import type { User } from '@/lib/auth';

type CreateTaskButtonProps = {
  projectId: string;
  members: User[];
};

export default function CreateTaskButton({ projectId, members }: CreateTaskButtonProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button compact onClick={() => setIsOpen(true)}>
        Créer une tâche
      </Button>

      {isOpen && (
        <TaskFormModal projectId={projectId} members={members} onClose={() => setIsOpen(false)} />
      )}
    </>
  );
}
