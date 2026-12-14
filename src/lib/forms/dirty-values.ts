import type { FieldValues } from "react-hook-form";

type DirtyFields<T> = Partial<Record<keyof T, unknown>>;

export function dirtyValues<T extends FieldValues>(
  values: T,
  dirtyFields: DirtyFields<T>,
): Partial<T> {
  const changed: Partial<T> = {};

  for (const key of Object.keys(dirtyFields) as (keyof T)[]) {
    if (dirtyFields[key]) {
      changed[key] = values[key];
    }
  }

  return changed;
}
