import { NextRequest } from "next/server";

import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { POST as loginVerify } from "@/app/api/session/login-verify/route";
import { POST as logout } from "@/app/api/session/logout/route";
import { POST as refresh } from "@/app/api/session/refresh/route";
import { server } from "@/test/msw/server";

const backend = "http://localhost:8000";

function sessionRequest(
  endpoint: string,
  init: { body?: unknown; refreshCookie?: string } = {},
) {
  return new NextRequest(`http://localhost:3000/api/session/${endpoint}`, {
    method: "POST",
    headers: init.refreshCookie
      ? { cookie: `grove_refresh=${init.refreshCookie}` }
      : undefined,
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });
}

describe("POST /api/session/login-verify", () => {
  it("returns only the access token and stores the refresh token in an httpOnly cookie", async () => {
    server.use(
      http.post(`${backend}/api/users/auth/login/verify/`, () =>
        HttpResponse.json({ access: "access-1", refresh: "refresh-1" }),
      ),
    );

    const response = await loginVerify(
      sessionRequest("login-verify", {
        body: { email: "sara@example.com", otp: "123456" },
      }),
    );

    expect(await response.json()).toEqual({ access: "access-1" });
    expect(response.cookies.get("grove_refresh")).toMatchObject({
      value: "refresh-1",
      httpOnly: true,
      sameSite: "strict",
      path: "/api/session",
    });
    expect(response.cookies.get("grove_session")).toMatchObject({
      value: "1",
      path: "/",
    });
  });

  it("passes the backend's validation errors through without setting cookies", async () => {
    server.use(
      http.post(`${backend}/api/users/auth/login/verify/`, () =>
        HttpResponse.json(
          { otp: ["Invalid or expired code."] },
          { status: 400 },
        ),
      ),
    );

    const response = await loginVerify(
      sessionRequest("login-verify", {
        body: { email: "sara@example.com", otp: "000000" },
      }),
    );

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      otp: ["Invalid or expired code."],
    });
    expect(response.cookies.get("grove_refresh")).toBeUndefined();
  });

  it("rejects a malformed body without calling the backend", async () => {
    const response = await loginVerify(
      sessionRequest("login-verify", { body: { phone: "x" } }),
    );

    expect(response.status).toBe(400);
  });
});

describe("POST /api/session/refresh", () => {
  it("rotates the refresh cookie", async () => {
    server.use(
      http.post(
        `${backend}/api/users/auth/token/refresh/`,
        async ({ request }) => {
          const body = (await request.json()) as { refresh: string };
          return body.refresh === "refresh-1"
            ? HttpResponse.json({ access: "access-2", refresh: "refresh-2" })
            : HttpResponse.json(
                { detail: "Token is blacklisted" },
                { status: 401 },
              );
        },
      ),
    );

    const response = await refresh(
      sessionRequest("refresh", { refreshCookie: "refresh-1" }),
    );

    expect(await response.json()).toEqual({ access: "access-2" });
    expect(response.cookies.get("grove_refresh")?.value).toBe("refresh-2");
  });

  it("clears both cookies when the refresh token is rejected", async () => {
    server.use(
      http.post(`${backend}/api/users/auth/token/refresh/`, () =>
        HttpResponse.json({ detail: "Token is blacklisted" }, { status: 401 }),
      ),
    );

    const response = await refresh(
      sessionRequest("refresh", { refreshCookie: "used-token" }),
    );

    expect(response.status).toBe(401);
    expect(response.cookies.get("grove_refresh")?.maxAge).toBe(0);
    expect(response.cookies.get("grove_session")?.maxAge).toBe(0);
  });

  it.each([500, 503, 429])(
    "keeps both cookies when the backend fails with %i",
    async (status) => {
      server.use(
        http.post(`${backend}/api/users/auth/token/refresh/`, () =>
          HttpResponse.json({ detail: "Unavailable." }, { status }),
        ),
      );

      const response = await refresh(
        sessionRequest("refresh", { refreshCookie: "refresh-1" }),
      );

      expect(response.status).toBe(503);
      expect(response.cookies.get("grove_refresh")).toBeUndefined();
      expect(response.cookies.get("grove_session")).toBeUndefined();
    },
  );

  it("answers 401 without a cookie and without calling the backend", async () => {
    const response = await refresh(sessionRequest("refresh"));

    expect(response.status).toBe(401);
  });
});

describe("POST /api/session/logout", () => {
  it("blacklists the refresh token and clears the cookies", async () => {
    let blacklisted: unknown = null;
    server.use(
      http.post(`${backend}/api/users/auth/logout/`, async ({ request }) => {
        blacklisted = await request.json();
        return HttpResponse.json({});
      }),
    );

    const response = await logout(
      sessionRequest("logout", { refreshCookie: "refresh-1" }),
    );

    expect(blacklisted).toEqual({ refresh: "refresh-1" });
    expect(response.cookies.get("grove_refresh")?.maxAge).toBe(0);
    expect(response.cookies.get("grove_session")?.maxAge).toBe(0);
  });

  it("clears the cookies even when the backend is unreachable", async () => {
    server.use(
      http.post(`${backend}/api/users/auth/logout/`, () =>
        HttpResponse.error(),
      ),
    );

    const response = await logout(
      sessionRequest("logout", { refreshCookie: "refresh-1" }),
    );

    expect(response.status).toBe(200);
    expect(response.cookies.get("grove_refresh")?.maxAge).toBe(0);
    expect(response.cookies.get("grove_session")?.maxAge).toBe(0);
  });
});
