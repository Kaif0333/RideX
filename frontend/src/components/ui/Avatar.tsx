export function Avatar({ name, src, size = 44 }: { name: string; src?: string | null; size?: number }) {
  return (
    <img
      src={src ?? `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`}
      alt={name}
      width={size}
      height={size}
      className="rounded-full object-cover"
      style={{ border: '2px solid var(--border)' }}
    />
  );
}
