import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { publicApi } from "@/lib/api/public-client";
import { readRefreshToken, withoutSessionCookies } from "@/lib/session/server";

export async function POST(request: NextRequest) {
  const refresh = readRefreshToken(request);

  if (refresh) {
    await publicApi
      .POST("/api/users/auth/logout/", { body: { refresh } })
      .catch(() => undefined);
  }

  return withoutSessionCookies(NextResponse.json({}));
}
