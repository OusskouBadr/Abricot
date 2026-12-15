type AvatarProps = {
  name?: string | null;
  email?: string;
  isActive?: boolean;
};

export default function Avatar({ name, email, isActive = false }: AvatarProps) {
  const fullName = name?.trim();

  const initials = fullName
    ? fullName
        .split(/\s+/)
        .slice(0, 2)
        .map((word) => word.charAt(0))
        .join('')
        .toUpperCase()
    : email?.charAt(0).toUpperCase() || '?';

  return (
    <span
      aria-hidden="true"
      className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-full text-sm font-medium transition-colors ${
        isActive ? 'bg-[#D45500] text-white' : 'bg-[#FFE8D9] text-[#111111]'
      }`}
    >
      {initials}
    </span>
  );
}
