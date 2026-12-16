import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { z } from "zod";

import type { components } from "@/lib/api/schema";
import {
  refreshCookieName,
  sessionApiPath,
  sessionFlagCookieName,
} from "@/lib/session/cookies";

type TokenPair =
  components["schemas"]["SignupVerify"] | components["schemas"]["LoginVerify"];

type BackendResult = {
  data?: TokenPair;
  error?: unknown;
  response: Response;
};

const refreshTokenMaxAgeSeconds = 7 * 24 * 60 * 60;

const otpVerifyBodySchema = z.object({
  email: z.string(),
  otp: z.string(),
});

function sharedCookieOptions() {
  return {
    sameSite: "strict" as const,
    secure: process.env.NODE_ENV === "production",
  };
}

export function withSessionCookies(
  response: NextResponse,
  refreshToken: string,
) {
  response.cookies.set(refreshCookieName, refreshToken, {
    ...sharedCookieOptions(),
    httpOnly: true,
    path: sessionApiPath,
    maxAge: refreshTokenMaxAgeSeconds,
  });
  response.cookies.set(sessionFlagCookieName, "1", {
    ...sharedCookieOptions(),
    path: "/",
    maxAge: refreshTokenMaxAgeSeconds,
  });

  return response;
}

export function withoutSessionCookies(response: NextResponse) {
  response.cookies.set(refreshCookieName, "", {
    ...sharedCookieOptions(),
    httpOnly: true,
    path: sessionApiPath,
    maxAge: 0,
  });
  response.cookies.set(sessionFlagCookieName, "", {
    ...sharedCookieOptions(),
    path: "/",
    maxAge: 0,
  });

  return response;
}

export function readRefreshToken(request: NextRequest) {
  return request.cookies.get(refreshCookieName)?.value;
}

export async function readOtpVerifyBody(request: NextRequest) {
  const parsed = otpVerifyBodySchema.safeParse(
    await request.json().catch(() => null),
  );

  return parsed.success ? parsed.data : null;
}

export function invalidRequestResponse() {
  return NextResponse.json(
    { non_field_errors: ["Invalid request."] },
    { status: 400 },
  );
}

export function startSessionFrom({ data, error, response }: BackendResult) {
  if (!data) {
    return NextResponse.json(error ?? {}, { status: response.status });
  }

  return withSessionCookies(
    NextResponse.json({ access: data.access }),
    data.refresh,
  );
}
