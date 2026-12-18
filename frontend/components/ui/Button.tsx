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
    primary: 'bg-[#1F1F1F] text-white hover:bg-[#383838]',
    secondary:
      'border border-[#B54B00] bg-white text-[#B54B00] hover:bg-[#FFE8D9]',
  };

  return (
    <button
      {...props}
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading}
      className={`inline-flex min-h-[50px] max-w-full cursor-pointer items-center justify-center gap-[10px] rounded-[10px] text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D45500] disabled:cursor-not-allowed disabled:bg-[#E5E7EB] disabled:text-gray-600 ${
        variants[variant]
      } ${compact ? 'px-4 py-[13px]' : 'px-7 py-[13px]'} ${className}`}
    >
      {isLoading ? loadingLabel : children}
    </button>
  );
}