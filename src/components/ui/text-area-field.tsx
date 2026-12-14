import type { ComponentProps } from "react";
import { useId } from "react";

import { cn } from "cn";

type TextAreaFieldProps = ComponentProps<"textarea"> & {
  label: string;
  error?: string;
};

export function TextAreaField({
  label,
  error,
  id,
  className,
  ...textAreaProps
}: TextAreaFieldProps) {
  const generatedId = useId();
  const textAreaId = id ?? generatedId;
  const errorId = `${textAreaId}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={textAreaId} className="text-sm font-medium">
        {label}
      </label>
      <textarea
        id={textAreaId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={cn(
          "min-h-28 rounded-field border border-input bg-pine-surface/70 px-4 py-3 text-base text-foreground transition-[border-color,box-shadow] outline-none placeholder:text-lichen focus-visible:border-sprout focus-visible:ring-3 focus-visible:ring-ring/30 aria-invalid:border-destructive",
          className,
        )}
        {...textAreaProps}
      />
      {error && (
        <p id={errorId} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
