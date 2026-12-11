import createClient from "openapi-fetch";

import { bufferedFetch } from "@/lib/api/buffered-fetch";
import type { paths } from "@/lib/api/schema";
import { apiBaseUrl } from "@/lib/env";

export function createApiClient() {
  return createClient<paths>({
    baseUrl: apiBaseUrl,
    fetch: bufferedFetch,
  });
}

export const publicApi = createApiClient();
