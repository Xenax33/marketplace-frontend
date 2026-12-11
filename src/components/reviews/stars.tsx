import { cn } from "cn";
import { Star } from "lucide-react";

const starValues = [1, 2, 3, 4, 5] as const;

export function Stars({
  rating,
  className,
}: {
  rating: number;
  className?: string;
}) {
  const filled = Math.round(rating);

  return (
    <span
      role="img"
      aria-label={`${rating} out of 5 stars`}
      className={cn("inline-flex gap-0.5", className)}
    >
      {starValues.map((value) => (
        <Star
          key={value}
          aria-hidden="true"
          className={cn(
            "size-4",
            value <= filled ? "fill-brass text-brass" : "text-lichen/50",
          )}
        />
      ))}
    </span>
  );
}

export function RatingSummary({
  average,
  count,
}: {
  average: number | null;
  count: number;
}) {
  if (average === null || count === 0) {
    return <p className="text-sm text-muted-foreground">No reviews yet</p>;
  }

  return (
    <p className="inline-flex items-center gap-2 text-sm">
      <Stars rating={average} />
      <span className="font-medium tabular-nums">{average.toFixed(1)}</span>
      <span className="text-muted-foreground">
        ({count === 1 ? "1 review" : `${count} reviews`})
      </span>
    </p>
  );
}
