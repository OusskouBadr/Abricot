import type { InputHTMLAttributes } from 'react';

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  label: string;
  error?: string;
  hint?: string;
};

export default function Input({ id, label, error, hint, className = '', ...props }: InputProps) {
  const describedBy =
    [props['aria-describedby'], hint ? `${id}-hint` : undefined, error ? `${id}-error` : undefined]
      .filter(Boolean)
      .join(' ') || undefined;

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium text-[#202020]">
        {label}
      </label>

      <input
        {...props}
        id={id}
        aria-invalid={error ? true : props['aria-invalid']}
        aria-describedby={describedBy}
        className={`h-[50px] w-full rounded-md border bg-white px-4 text-sm text-[#202020] placeholder:text-gray-500 read-only:bg-gray-50 focus-visible:outline-2 focus-visible:outline-[#D45500] disabled:cursor-not-allowed disabled:bg-gray-100 ${
          error ? 'border-red-600' : 'border-gray-300'
        } ${className}`}
      />

      {hint && (
        <p id={`${id}-hint`} className="text-xs text-gray-600">
          {hint}
        </p>
      )}

      {error && (
        <p id={`${id}-error`} role="alert" className="text-xs text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
