const placeholderOrigin = "http://placeholder.invalid";

export function safeRedirectPath(candidate: string | null): string {
  if (!candidate?.startsWith("/")) {
    return "/";
  }

  const url = new URL(candidate, placeholderOrigin);

  if (url.origin !== placeholderOrigin) {
    return "/";
  }

  return `${url.pathname}${url.search}${url.hash}`;
}
