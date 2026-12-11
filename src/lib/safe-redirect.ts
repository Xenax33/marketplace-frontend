export function safeRedirectPath(candidate: string | null): string {
  if (
    !candidate?.startsWith("/") ||
    candidate.startsWith("//") ||
    candidate.startsWith("/\\")
  ) {
    return "/";
  }

  return candidate;
}
