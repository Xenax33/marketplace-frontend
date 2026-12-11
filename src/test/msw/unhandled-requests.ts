import type { SetupServer } from "msw/node";

const unhandledRequests: string[] = [];

export function recordUnhandledRequests(server: SetupServer) {
  server.events.on("request:unhandled", ({ request }) => {
    unhandledRequests.push(`${request.method} ${request.url}`);
  });
}

export function failOnUnhandledRequests() {
  const requests = unhandledRequests.splice(0);

  if (requests.length > 0) {
    throw new Error(`Unmocked requests: ${requests.join(", ")}`);
  }
}
