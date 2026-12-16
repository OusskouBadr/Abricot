'use client';

import { useId, useState } from 'react';
import type { SubmitEvent } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';
import Avatar from '@/components/ui/Avatar';
import type { User } from '@/lib/auth';

type TaskCommentFormProps = {
  projectId: string;
  taskId: string;
  currentUser: User;
};

export default function TaskCommentForm({ projectId, taskId, currentUser }: TaskCommentFormProps) {
  const router = useRouter();
  const inputId = useId();

  const [content, setContent] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!content.trim() || isLoading) return;

    setIsLoading(true);
    setError('');

    try {
      const response = await fetch(`/api/projects/${projectId}/tasks/${taskId}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content: content.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Impossible d’ajouter le commentaire.');
      }

      setContent('');
      router.refresh();
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Impossible d’ajouter le commentaire.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-start gap-3">
      <Avatar name={currentUser.name} email={currentUser.email} size="small" />

      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <label htmlFor={inputId} className="sr-only">
          Ajouter un commentaire
        </label>

        <textarea
          id={inputId}
          placeholder="Ajouter un commentaire..."
          value={content}
          onChange={(event) => setContent(event.target.value)}
          maxLength={2000}
          rows={3}
          disabled={isLoading}
          required
          className="min-h-[84px] w-full resize-y rounded-xl border border-transparent bg-[#F9FAFB] p-4 text-sm text-[#202020] placeholder:text-gray-600 focus-visible:outline-2 focus-visible:outline-[#D45500]"
        />

        {error && (
          <p role="alert" className="text-xs text-red-700">
            {error}
          </p>
        )}

        {(content.trim() || isLoading) && (
          <Button
            type="submit"
            compact
            isLoading={isLoading}
            loadingLabel="Envoi..."
            disabled={!content.trim()}
            className="self-end"
          >
            Envoyer
          </Button>
        )}
      </div>
    </form>
  );
}
