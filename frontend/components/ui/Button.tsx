import type { ButtonHTMLAttributes } from 'react';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary';
  isLoading?: boolean;
  loadingLabel?: string;
};

export default function Button({
  children,
  variant = 'primary',
  isLoading = false,
  loadingLabel = 'Chargement...',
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
      className={`inline-flex min-h-[50px] cursor-pointer items-center justify-center gap-2 rounded-[10px] px-7 py-3 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D45500] disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${className}`}
    >
      {isLoading ? loadingLabel : children}
    </button>
  );
}
