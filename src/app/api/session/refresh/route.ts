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

  const { data, response } = await publicApi.POST(
    "/api/users/auth/token/refresh/",
    {
      body: { refresh },
    },
  );

  if (response.status === 401) {
    return withoutSessionCookies(
      NextResponse.json({ detail: "Session expired." }, { status: 401 }),
    );
  }

  if (!data) {
    return NextResponse.json(
      { detail: "Couldn't refresh the session. Try again." },
      { status: 503 },
    );
  }

  return withSessionCookies(
    NextResponse.json({ access: data.access }),
    data.refresh,
  );
}
