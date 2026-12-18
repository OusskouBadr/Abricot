'use client';

import { useEffect, useId, useRef } from 'react';
import type { ReactNode } from 'react';

type ModalProps = {
  title: ReactNode;
  children: ReactNode;
  onClose: () => void;
  isLoading?: boolean;
  size?: 'default' | 'wide' | 'ai' | 'ai-list';
};

export default function Modal({
  title,
  children,
  onClose,
  isLoading = false,
  size = 'default',
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const titleId = useId();

  // Ouverture de la modale et placement du focus sur le titre.
  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
      titleRef.current?.focus();
    }
  }, []);

  function closeModal() {
    if (isLoading) return;

    dialogRef.current?.close();
    onClose();
  }

  const sizes = {
    default: 'max-w-[598px] sm:px-[73px] sm:pt-[79px] sm:pb-[79px]',
    wide: 'max-w-[850px] sm:px-8 sm:pt-12 sm:pb-8',
    ai: 'h-[min(797px,90dvh)] max-w-[598px] open:flex open:flex-col sm:px-[73px] sm:pt-[79px] sm:pb-[79px]',
    'ai-list': 'max-w-[598px] sm:px-[73px] sm:pt-[79px] sm:pb-[39px]',
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        closeModal();
      }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;

        const rect = event.currentTarget.getBoundingClientRect();

        const isOutside =
          event.clientX < rect.left ||
          event.clientX > rect.right ||
          event.clientY < rect.top ||
          event.clientY > rect.bottom;

        if (isOutside) closeModal();
      }}
      className={`fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%_-_2rem)] overflow-x-hidden overflow-y-auto overscroll-contain rounded-[10px] bg-white px-5 pt-12 pb-8 text-[#1F1F1F] backdrop:bg-black/30 ${sizes[size]}`}
    >
      {/* Bouton de fermeture */}
      <button
        type="button"
        aria-label="Fermer la fenêtre"
        onClick={closeModal}
        disabled={isLoading}
        className="absolute top-2 right-2 flex h-11 w-11 cursor-pointer items-center justify-center rounded-md text-2xl font-light text-[#6B7280] hover:text-[#1F1F1F] focus-visible:outline-2 focus-visible:outline-[#D45500] disabled:cursor-not-allowed disabled:opacity-50 sm:top-5 sm:right-5"
      >
        ×
      </button>

      {/* Titre de la modale */}
      <h2
        ref={titleRef}
        id={titleId}
        tabIndex={-1}
        className={`shrink-0 text-xl font-medium wrap-anywhere focus:outline-none sm:text-2xl ${
          size === 'ai' || size === 'ai-list' ? 'mb-10' : 'mb-7 sm:mb-[56px]'
        }`}
      >
        {title}
      </h2>

      {children}
    </dialog>
  );
}
