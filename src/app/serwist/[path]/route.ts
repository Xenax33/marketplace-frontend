import { randomUUID } from "node:crypto";

import { createSerwistRoute } from "@serwist/turbopack";

const offlinePageRevision = randomUUID();

export const { dynamic, dynamicParams, revalidate, generateStaticParams, GET } =
  createSerwistRoute({
    swSrc: "src/service-worker/sw.ts",
    useNativeEsbuild: true,
    additionalPrecacheEntries: [
      { url: "/offline", revision: offlinePageRevision },
    ],
  });
