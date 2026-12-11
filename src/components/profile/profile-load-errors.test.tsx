import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AccountOverview } from "@/components/profile/account-overview";
import { ProfileEditor } from "@/components/profile/profile-editor";
import { sessionStore } from "@/lib/session/session-store";
import { server } from "@/test/msw/server";
import { renderWithProviders } from "@/test/render";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn() }),
}));

const backend = "http://localhost:8000";
const retryTimeout = { timeout: 6000 };

function failProfileRequests(path: string) {
  server.use(
    http.get(`${backend}${path}`, () =>
      HttpResponse.json({ detail: "Server error." }, { status: 500 }),
    ),
  );
}

describe("profile load errors", () => {
  afterEach(() => {
    sessionStore.setAnonymous();
  });

  it("lets the user retry when the profile editor doesn't load", async () => {
    sessionStore.setAuthenticated("access");
    failProfileRequests("/api/users/me/");

    renderWithProviders(<ProfileEditor />);

    expect(
      await screen.findByText("Your profile didn't load.", {}, retryTimeout),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try again" })).toBeVisible();
  }, 10_000);

  it("lets the user retry when the account summary doesn't load", async () => {
    sessionStore.setAuthenticated("access");
    failProfileRequests("/api/users/me/");

    renderWithProviders(<AccountOverview />);

    expect(
      await screen.findByText("Your profile didn't load.", {}, retryTimeout),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try again" })).toBeVisible();
  }, 10_000);
});
