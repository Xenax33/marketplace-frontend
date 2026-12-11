const methodsWithoutBody = new Set(["GET", "HEAD"]);

export async function bufferedFetch(request: Request): Promise<Response> {
  const body = methodsWithoutBody.has(request.method)
    ? undefined
    : await request.arrayBuffer();

  return globalThis.fetch(request.url, {
    method: request.method,
    headers: request.headers,
    body,
    signal: request.signal,
  });
}
