import type { ButtonHTMLAttributes } from 'react';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary';
  isLoading?: boolean;
  loadingLabel?: string;
  compact?: boolean;
};

export default function Button({
  children,
  variant = 'primary',
  isLoading = false,
  loadingLabel = 'Chargement...',
  compact = false,
  disabled,
  type = 'button',
  className = '',
  ...props
}: ButtonProps) {
  const variants = {
    primary: 'bg-[#202020] text-white hover:bg-[#383838]',
    secondary: 'border border-[#D45500] bg-white text-[#D45500] hover:bg-[#FFE8D9]',
  };

  return (
    <button
      {...props}
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-[10px] text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D45500] disabled:cursor-not-allowed ${
        variants[variant]
      } ${
        compact
          ? 'min-h-10 px-4 py-2 disabled:bg-[#E5E7EB] disabled:text-[#9CA3AF]'
          : 'min-h-[50px] px-7 py-3 disabled:opacity-60'
      } ${className}`}
    >
      {isLoading ? loadingLabel : children}
    </button>
  );
}
