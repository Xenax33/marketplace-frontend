import type { ComponentProps } from "react";
import { useId } from "react";

import { cn } from "cn";

type TextFieldProps = ComponentProps<"input"> & {
  label: string;
  error?: string;
};

export function TextField({
  label,
  error,
  id,
  className,
  ...inputProps
}: TextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="text-sm font-medium">
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={cn(
          "h-12 rounded-field border border-input bg-pine-surface/70 px-4 text-base text-foreground transition-[border-color,box-shadow] outline-none placeholder:text-lichen focus-visible:border-sprout focus-visible:ring-3 focus-visible:ring-ring/30 aria-invalid:border-destructive",
          className,
        )}
        {...inputProps}
      />
      {error && (
        <p id={errorId} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
