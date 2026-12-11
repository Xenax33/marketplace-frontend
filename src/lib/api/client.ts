import type { Middleware } from "openapi-fetch";

import { bufferedFetch } from "@/lib/api/buffered-fetch";
import { createApiClient } from "@/lib/api/public-client";
import { hasSessionFlag, refreshSession } from "@/lib/session/session-client";
import { sessionStore } from "@/lib/session/session-store";

const unsentCopies = new Map<string, Request>();

function withAccessToken(request: Request, token: string) {
  request.headers.set("Authorization", `Bearer ${token}`);
  return request;
}

const authMiddleware: Middleware = {
  onRequest({ request, id }) {
    const token = sessionStore.getAccessToken();
    const authorizedRequest = token ? withAccessToken(request, token) : request;

    unsentCopies.set(id, authorizedRequest.clone());
    return authorizedRequest;
  },
  async onResponse({ response, id }) {
    const unsentCopy = unsentCopies.get(id);
    unsentCopies.delete(id);

    if (response.status !== 401 || !unsentCopy || !hasSessionFlag()) {
      return response;
    }

    const newToken = await refreshSession();

    return newToken
      ? bufferedFetch(withAccessToken(unsentCopy, newToken))
      : response;
  },
  onError({ id }) {
    unsentCopies.delete(id);
  },
};

export const api = createApiClient();
api.use(authMiddleware);
