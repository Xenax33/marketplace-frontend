import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { publicApi } from "@/lib/api/public-client";
import {
  readRefreshToken,
  withoutSessionCookies,
  withSessionCookies,
} from "@/lib/session/server";

export async function POST(request: NextRequest) {
  const refresh = readRefreshToken(request);

  if (!refresh) {
    return withoutSessionCookies(
      NextResponse.json({ detail: "Not logged in." }, { status: 401 }),
    );
  }

  const { data } = await publicApi.POST("/api/auth/token/refresh/", {
    body: { refresh },
  });

  if (!data) {
    return withoutSessionCookies(
      NextResponse.json({ detail: "Session expired." }, { status: 401 }),
    );
  }

  return withSessionCookies(
    NextResponse.json({ access: data.access }),
    data.refresh,
  );
}
