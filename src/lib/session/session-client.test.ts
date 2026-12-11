import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it } from "vitest";

import { refreshSession } from "@/lib/session/session-client";
import { sessionStore } from "@/lib/session/session-store";
import { server } from "@/test/msw/server";

const refreshUrl = `${window.location.origin}/api/session/refresh`;

describe("refreshSession", () => {
  beforeEach(() => {
    sessionStore.setAnonymous();
  });

  it("sends one refresh request for many simultaneous callers", async () => {
    let refreshRequests = 0;
    server.use(
      http.post(refreshUrl, () => {
        refreshRequests += 1;
        return HttpResponse.json({ access: "new-access" });
      }),
    );

    const tokens = await Promise.all([
      refreshSession(),
      refreshSession(),
      refreshSession(),
    ]);

    expect(refreshRequests).toBe(1);
    expect(tokens).toEqual(["new-access", "new-access", "new-access"]);
    expect(sessionStore.getAccessToken()).toBe("new-access");
    expect(sessionStore.getStatus()).toBe("authenticated");
  });

  it("refreshes again once the previous refresh has finished", async () => {
    let refreshRequests = 0;
    server.use(
      http.post(refreshUrl, () => {
        refreshRequests += 1;
        return HttpResponse.json({ access: `access-${refreshRequests}` });
      }),
    );

    await refreshSession();
    const secondToken = await refreshSession();

    expect(refreshRequests).toBe(2);
    expect(secondToken).toBe("access-2");
  });

  it("ends the session when the refresh is rejected", async () => {
    sessionStore.setAuthenticated("old-access");
    server.use(
      http.post(refreshUrl, () =>
        HttpResponse.json({ detail: "Session expired." }, { status: 401 }),
      ),
    );

    expect(await refreshSession()).toBeNull();
    expect(sessionStore.getAccessToken()).toBeNull();
    expect(sessionStore.getStatus()).toBe("anonymous");
  });

  it("keeps the session when the refresh fails for another reason", async () => {
    sessionStore.setAuthenticated("old-access");
    server.use(
      http.post(refreshUrl, () =>
        HttpResponse.json({ detail: "Try again later." }, { status: 503 }),
      ),
    );

    expect(await refreshSession()).toBeNull();
    expect(sessionStore.getAccessToken()).toBe("old-access");
    expect(sessionStore.getStatus()).toBe("authenticated");
  });
});
