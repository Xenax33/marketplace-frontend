import { cn } from "cn";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "rounded-field bg-white/8 motion-safe:animate-pulse",
        className,
      )}
    />
  );
}
