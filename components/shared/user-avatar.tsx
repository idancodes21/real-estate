import Image from "next/image";

interface UserAvatarProps {
  name: string;
  src?: string | null;
  className?: string; 
}

export default function UserAvatar({
  name,
  src,
  className = "size-10",
}: UserAvatarProps) {
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-full bg-muted ${className}`}
    >
      {src ? (
        <Image src={src} alt={name} fill sizes="48px" className="object-cover" />
      ) : (
        <span className="flex size-full items-center justify-center text-xs font-semibold text-muted-foreground">
          {initials}
        </span>
      )}
    </div>
  );
}