"use client";

import type { Ref } from "react";
import { useId } from "react";

import { cn } from "cn";
import { Star } from "lucide-react";
import { m } from "motion/react";

import { springs } from "@/lib/motion/springs";

const ratingLabels = ["Terrible", "Poor", "Okay", "Good", "Excellent"] as const;

type StarRatingInputProps = {
  value: number;
  onChange: (rating: number) => void;
  error?: string;
  ref?: Ref<HTMLInputElement>;
};

export function StarRatingInput({
  value,
  onChange,
  error,
  ref,
}: StarRatingInputProps) {
  const name = useId();
  const errorId = useId();
  const focusTarget = value > 0 ? value : 1;

  return (
    <fieldset className="flex flex-col gap-1.5">
      <legend className="mb-1 text-sm font-medium">Rating</legend>
      <div className="flex items-center gap-1">
        {ratingLabels.map((label, index) => {
          const rating = index + 1;
          const isFilled = rating <= value;

          return (
            <label
              key={label}
              className="flex size-11 cursor-pointer items-center justify-center rounded-full has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
            >
              <input
                ref={rating === focusTarget ? ref : undefined}
                type="radio"
                name={name}
                value={rating}
                checked={value === rating}
                aria-describedby={error ? errorId : undefined}
                onChange={() => onChange(rating)}
                className="sr-only"
              />
              <span className="sr-only">
                {rating} {rating === 1 ? "star" : "stars"}, {label}
              </span>
              <m.span
                key={isFilled ? `filled-${value}` : "empty"}
                aria-hidden="true"
                initial={isFilled ? { scale: 0.6 } : false}
                animate={{ scale: 1 }}
                transition={springs.pop}
              >
                <Star
                  className={cn(
                    "size-8",
                    isFilled ? "fill-brass text-brass" : "text-lichen",
                  )}
                />
              </m.span>
            </label>
          );
        })}
        <span className="ml-2 text-sm text-muted-foreground">
          {value > 0 ? ratingLabels[value - 1] : "Tap a star"}
        </span>
      </div>
      {error && (
        <p id={errorId} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </fieldset>
  );
}
