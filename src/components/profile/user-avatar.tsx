import Image from "next/image";

import { cn } from "cn";

const sizes = {
  md: { pixels: 48, className: "size-12 text-lg" },
  lg: { pixels: 96, className: "size-24 text-3xl" },
};

type UserAvatarProps = {
  src?: string | null;
  name: string;
  size?: keyof typeof sizes;
};

export function UserAvatar({ src, name, size = "md" }: UserAvatarProps) {
  const { pixels, className } = sizes[size];

  if (src) {
    return (
      <Image
        src={src}
        alt=""
        width={pixels}
        height={pixels}
        className={cn("shrink-0 rounded-full object-cover", className)}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-forest font-heading font-bold text-white",
        className,
      )}
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
}
