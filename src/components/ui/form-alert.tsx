export function FormAlert({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return (
    <p
      role="alert"
      className="rounded-field bg-destructive/15 px-4 py-3 text-sm text-destructive"
    >
      {message}
    </p>
  );
}
