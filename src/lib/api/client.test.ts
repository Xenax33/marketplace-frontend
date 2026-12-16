import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { api } from "@/lib/api/client";
import { sessionFlagCookieName } from "@/lib/session/cookies";
import { sessionStore } from "@/lib/session/session-store";
import { server } from "@/test/msw/server";

const profileUrl = "http://localhost:8000/api/users/me/";
const refreshUrl = `${window.location.origin}/api/session/refresh`;

const profile = {
  email: "saad@example.com",
  phone_number: "+923001234567",
  username: "saad",
  first_name: "",
  last_name: "",
  bio: "",
  avatar: null,
  date_joined: "2026-12-01T10:00:00Z",
};

function profileRequiringToken(validToken: string) {
  return http.get(profileUrl, ({ request }) =>
    request.headers.get("Authorization") === `Bearer ${validToken}`
      ? HttpResponse.json(profile)
      : HttpResponse.json({ detail: "Token expired." }, { status: 401 }),
  );
}

describe("api client", () => {
  beforeEach(() => {
    document.cookie = `${sessionFlagCookieName}=1; path=/`;
  });

  afterEach(() => {
    document.cookie = `${sessionFlagCookieName}=; max-age=0; path=/`;
    sessionStore.setAnonymous();
  });

  it("sends the access token", async () => {
    sessionStore.setAuthenticated("valid-access");
    server.use(profileRequiringToken("valid-access"));

    const { data } = await api.GET("/api/users/me/");

    expect(data?.username).toBe("saad");
  });

  it("refreshes an expired token and retries the request once", async () => {
    sessionStore.setAuthenticated("expired-access");
    server.use(
      profileRequiringToken("fresh-access"),
      http.post(refreshUrl, () =>
        HttpResponse.json({ access: "fresh-access" }),
      ),
    );

    const { data } = await api.GET("/api/users/me/");

    expect(data?.username).toBe("saad");
    expect(sessionStore.getAccessToken()).toBe("fresh-access");
  });

  it("returns the 401 when the session can't be refreshed", async () => {
    sessionStore.setAuthenticated("expired-access");
    server.use(
      profileRequiringToken("fresh-access"),
      http.post(refreshUrl, () =>
        HttpResponse.json({ detail: "Session expired." }, { status: 401 }),
      ),
    );

    const { response } = await api.GET("/api/users/me/");

    expect(response.status).toBe(401);
    expect(sessionStore.getStatus()).toBe("anonymous");
  });

  it("doesn't try to refresh when there is no session", async () => {
    document.cookie = `${sessionFlagCookieName}=; max-age=0; path=/`;
    let refreshRequests = 0;
    server.use(
      profileRequiringToken("fresh-access"),
      http.post(refreshUrl, () => {
        refreshRequests += 1;
        return HttpResponse.json({ access: "fresh-access" });
      }),
    );

    const { response } = await api.GET("/api/users/me/");

    expect(response.status).toBe(401);
    expect(refreshRequests).toBe(0);
  });
});
