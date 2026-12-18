import type { InputHTMLAttributes } from 'react';

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  compact?: boolean;
};

export default function Input({
  id,
  label,
  error,
  hint,
  compact = false,
  className = '',
  ...props
}: InputProps) {
  const describedBy =
    [props['aria-describedby'], hint ? `${id}-hint` : undefined, error ? `${id}-error` : undefined]
      .filter(Boolean)
      .join(' ') || undefined;

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-normal text-[#1F1F1F]">
        {label}
      </label>

      <input
        {...props}
        id={id}
        aria-invalid={error ? true : props['aria-invalid']}
        aria-describedby={describedBy}
        className={`h-[50px] w-full max-w-full min-w-0 rounded-[4px] border bg-white px-4 text-[#1F1F1F] placeholder:text-[#6B7280] read-only:bg-gray-50 focus-visible:outline-2 focus-visible:outline-[#D45500] disabled:cursor-not-allowed disabled:bg-gray-100 ${
          compact ? 'text-xs' : 'text-sm'
        } ${error ? 'border-red-600' : 'border-gray-300'} ${className}`}
      />

      {hint && (
        <p id={`${id}-hint`} className="text-xs text-[#6B7280]">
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
