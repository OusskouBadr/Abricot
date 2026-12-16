type AvatarProps = {
  name?: string | null;
  email?: string;
  isActive?: boolean;
  size?: 'small' | 'large';
  variant?: 'orange' | 'gray';
};

export default function Avatar({
  name,
  email,
  isActive = false,
  size = 'large',
  variant = 'orange',
}: AvatarProps) {
  const fullName = name?.trim();

  const initials = fullName
    ? fullName
        .split(/\s+/)
        .slice(0, 2)
        .map((word) => word.charAt(0))
        .join('')
        .toUpperCase()
    : email?.charAt(0).toUpperCase() || '?';

  const sizes = {
    small: 'h-6 w-6 text-[10px]',
    large: 'h-16 w-16 text-sm',
  };

  const colors = {
    orange: 'bg-[#FFE8D9] text-[#111111]',
    gray: 'bg-gray-200 text-[#111111]',
  };

  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full font-medium transition-colors ${
        sizes[size]
      } ${isActive ? 'bg-[#D45500] text-white' : colors[variant]}`}
    >
      {initials}
    </span>
  );
}
