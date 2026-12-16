'use client';

import { useEffect, useId, useRef } from 'react';
import type { ReactNode } from 'react';

type ModalProps = {
  title: string;
  children: ReactNode;
  onClose: () => void;
  isLoading?: boolean;
};

export default function Modal({ title, children, onClose, isLoading = false }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  }, []);

  function closeModal() {
    if (isLoading) return;

    dialogRef.current?.close();
    onClose();
  }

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
      className="fixed inset-0 m-auto max-h-[90vh] w-[90vw] max-w-[456px] overflow-y-auto rounded-lg bg-white px-6 pt-16 pb-14 text-[#202020] backdrop:bg-black/30 sm:px-14"
    >
      <button
        type="button"
        aria-label="Fermer la fenêtre"
        onClick={closeModal}
        disabled={isLoading}
        className="absolute top-5 right-6 flex h-8 w-8 cursor-pointer items-center justify-center text-2xl font-light text-gray-500 hover:text-black"
      >
        ×
      </button>

      <h2 id={titleId} className="mb-7 text-xl font-medium">
        {title}
      </h2>

      {children}
    </dialog>
  );
}
