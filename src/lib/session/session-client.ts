import { z } from "zod";

import type { RequestResult } from "@/lib/api/request-result";
import { genericErrorMessage } from "@/lib/forms/apply-api-errors";
import { sessionApiPath, sessionFlagCookieName } from "@/lib/session/cookies";
import { sessionStore } from "@/lib/session/session-store";

const accessResponseSchema = z.object({ access: z.string() });

export type OtpVerifyBody = { phone_number: string; otp: string };

let inFlightRefresh: Promise<string | null> | null = null;

function sessionUrl(endpoint: string) {
  return new URL(`${sessionApiPath}/${endpoint}`, window.location.origin);
}

function postToSession(endpoint: string, body?: unknown) {
  return fetch(sessionUrl(endpoint), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

async function runExclusivelyAcrossTabs<T>(task: () => Promise<T>): Promise<T> {
  if (!("locks" in navigator)) {
    return task();
  }

  return await navigator.locks.request("grove-session-refresh", task);
}

async function requestNewAccessToken() {
  const response = await postToSession("refresh");

  if (response.status === 401) {
    sessionStore.setAnonymous();
    return null;
  }

  if (!response.ok) {
    return null;
  }

  const { access } = accessResponseSchema.parse(await response.json());
  sessionStore.setAuthenticated(access);
  return access;
}

export function refreshSession(): Promise<string | null> {
  inFlightRefresh ??= runExclusivelyAcrossTabs(requestNewAccessToken).finally(
    () => {
      inFlightRefresh = null;
    },
  );

  return inFlightRefresh;
}

export function hasSessionFlag() {
  return document.cookie
    .split("; ")
    .some((cookie) => cookie.startsWith(`${sessionFlagCookieName}=`));
}

export async function verifyOtp(
  flow: "login" | "signup",
  body: OtpVerifyBody,
): Promise<RequestResult> {
  const response = await postToSession(`${flow}-verify`, body).catch(
    () => null,
  );

  if (!response) {
    return { ok: false, errorBody: { detail: genericErrorMessage } };
  }

  const responseBody: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    return { ok: false, errorBody: responseBody };
  }

  sessionStore.setAuthenticated(
    accessResponseSchema.parse(responseBody).access,
  );
  return { ok: true };
}

export async function logOut() {
  await postToSession("logout").catch(() => null);
  sessionStore.setSignedOut();
}
