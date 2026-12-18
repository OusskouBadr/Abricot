'use client';

import { useEffect, useId, useRef } from 'react';
import type { ReactNode } from 'react';

type ModalProps = {
  title: string;
  children: ReactNode;
  onClose: () => void;
  isLoading?: boolean;
  size?: 'default' | 'wide';
};

export default function Modal({
  title,
  children,
  onClose,
  isLoading = false,
  size = 'default',
}: ModalProps) {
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
      className={`fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%_-_2rem)] overflow-x-hidden overflow-y-auto overscroll-contain rounded-lg bg-white px-4 pt-12 pb-6 text-[#202020] backdrop:bg-black/30 ${
        size === 'wide'
          ? 'max-w-[850px] sm:px-8 sm:pt-12 sm:pb-8'
          : 'max-w-[456px] sm:px-14 sm:pt-16 sm:pb-14'
      }`}
    >
      <button
        type="button"
        aria-label="Fermer la fenêtre"
        onClick={closeModal}
        disabled={isLoading}
        className="absolute top-2 right-2 flex h-11 w-11 cursor-pointer items-center justify-center rounded-md text-2xl font-light text-gray-500 hover:text-black focus-visible:outline-2 focus-visible:outline-[#D45500] disabled:cursor-not-allowed disabled:opacity-50 sm:top-4 sm:right-4"
      >
        ×
      </button>

      <h2
        id={titleId}
        className="mb-6 text-lg font-medium wrap-anywhere sm:mb-7 sm:text-xl"
      >
        {title}
      </h2>

      {children}
    </dialog>
  );
}