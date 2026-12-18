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
      <label
        htmlFor={id}
        className={`font-medium text-[#202020] ${compact ? 'text-xs' : 'text-sm'}`}
      >
        {label}
      </label>

      <input
        {...props}
        id={id}
        aria-invalid={error ? true : props['aria-invalid']}
        aria-describedby={describedBy}
        className={`w-full max-w-full min-w-0 rounded-md border bg-white px-4 text-sm text-[#202020] placeholder:text-gray-500 read-only:bg-gray-50 focus-visible:outline-2 focus-visible:outline-[#D45500] disabled:cursor-not-allowed disabled:bg-gray-100 ${
          compact ? 'h-10' : 'h-[50px]'
        } ${error ? 'border-red-600' : 'border-gray-300'} ${className}`}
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
