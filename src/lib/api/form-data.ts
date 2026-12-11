type FormFieldValue = Blob | string | number | null | undefined;

export function toFormData(fields?: Record<string, FormFieldValue>) {
  const formData = new FormData();

  for (const [name, value] of Object.entries(fields ?? {})) {
    if (value === null || value === undefined) {
      continue;
    }

    formData.append(name, value instanceof Blob ? value : String(value));
  }

  return formData;
}
