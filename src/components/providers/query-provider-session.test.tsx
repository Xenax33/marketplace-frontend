import { act, render, screen } from "@testing-library/react";
import { delay, http, HttpResponse } from "msw";
import { afterEach, describe, expect, it } from "vitest";

import { QueryProvider } from "@/components/providers/query-provider";
import { useMyProfile } from "@/lib/queries/profile";
import { sessionStore } from "@/lib/session/session-store";
import { server } from "@/test/msw/server";

const profileUrl = "http://localhost:8000/api/users/me/";

function ProfileName() {
  const { data } = useMyProfile();

  return <p>{data ? `Signed in as ${data.username}` : "Loading"}</p>;
}

describe("QueryProvider", () => {
  afterEach(() => {
    sessionStore.setAnonymous();
  });

  it("doesn't show the previous user's data after the session expires", async () => {
    let username = "alice";
    server.use(
      http.get(profileUrl, async () => {
        const current = username;
        await delay(50);
        return HttpResponse.json({ username: current });
      }),
    );

    sessionStore.setAuthenticated("token-alice");
    const { rerender } = render(
      <QueryProvider>
        <ProfileName />
      </QueryProvider>,
    );
    await screen.findByText("Signed in as alice");
    rerender(<QueryProvider>{null}</QueryProvider>);

    act(() => sessionStore.setAnonymous());
    username = "bob";
    act(() => sessionStore.setAuthenticated("token-bob"));
    rerender(
      <QueryProvider>
        <ProfileName />
      </QueryProvider>,
    );

    expect(screen.queryByText("Signed in as alice")).not.toBeInTheDocument();
    expect(await screen.findByText("Signed in as bob")).toBeInTheDocument();
  });

  it("keeps cached data while the session stays signed in", async () => {
    let requests = 0;
    server.use(
      http.get(profileUrl, () => {
        requests += 1;
        return HttpResponse.json({ username: "alice" });
      }),
    );

    sessionStore.setAuthenticated("token-1");
    const { rerender } = render(
      <QueryProvider>
        <ProfileName />
      </QueryProvider>,
    );
    await screen.findByText("Signed in as alice");
    rerender(<QueryProvider>{null}</QueryProvider>);

    act(() => sessionStore.setAuthenticated("token-2"));
    rerender(
      <QueryProvider>
        <ProfileName />
      </QueryProvider>,
    );

    expect(screen.getByText("Signed in as alice")).toBeInTheDocument();
    expect(requests).toBe(1);
  });
});
