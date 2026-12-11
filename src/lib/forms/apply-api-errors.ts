import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { z } from "zod";

import { ApiError } from "@/lib/api/api-error";

export const genericErrorMessage = "Something went wrong. Try again.";

const apiErrorBodySchema = z.record(
  z.string(),
  z.union([z.array(z.string()), z.string()]),
);

export function applyApiErrors<TFieldValues extends FieldValues>(
  setError: UseFormSetError<TFieldValues>,
  body: unknown,
  fieldNames: readonly Path<TFieldValues>[],
) {
  const parsed = apiErrorBodySchema.safeParse(body);

  if (!parsed.success || Object.keys(parsed.data).length === 0) {
    setError("root.serverError", { message: genericErrorMessage });
    return;
  }

  for (const [key, value] of Object.entries(parsed.data)) {
    const message = Array.isArray(value) ? value.join(" ") : value;
    const fieldName = fieldNames.find((name) => name === key);

    if (fieldName) {
      setError(fieldName, { message });
    } else {
      setError("root.serverError", { message });
    }
  }
}

export function applyMutationError<TFieldValues extends FieldValues>(
  setError: UseFormSetError<TFieldValues>,
  error: unknown,
  fieldNames: readonly Path<TFieldValues>[],
) {
  applyApiErrors(
    setError,
    error instanceof ApiError ? error.body : null,
    fieldNames,
  );
}
