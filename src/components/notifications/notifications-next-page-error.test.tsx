import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { NotificationsView } from "@/components/notifications/notifications-view";
import type { Notification } from "@/lib/queries/notifications";
import { sessionStore } from "@/lib/session/session-store";
import { server } from "@/test/msw/server";
import { renderWithProviders } from "@/test/render";

const notificationsUrl = "http://localhost:8000/api/notifications/";

const notification: Notification = {
  id: 1,
  notification_type: "new_order",
  message: "New order 41 from @saad.",
  order: 41,
  conversation: null,
  product: null,
  is_read: true,
  created_at: "2026-12-11T10:00:00Z",
};

describe("NotificationsView next page", () => {
  beforeEach(() => {
    sessionStore.setAuthenticated("access");
  });

  afterEach(() => {
    sessionStore.setAnonymous();
  });

  it("says so when showing more notifications fails", async () => {
    server.use(
      http.get(`${notificationsUrl}unread-count/`, () =>
        HttpResponse.json({ unread_count: 0 }),
      ),
      http.get(notificationsUrl, ({ request }) =>
        new URL(request.url).searchParams.get("page") === "2"
          ? HttpResponse.json({ detail: "Server error." }, { status: 500 })
          : HttpResponse.json({
              count: 2,
              next: `${notificationsUrl}?page=2`,
              previous: null,
              results: [notification],
            }),
      ),
    );

    const { user } = renderWithProviders(<NotificationsView />);
    await user.click(await screen.findByRole("button", { name: "Show more" }));

    expect(
      await screen.findByText(
        "More notifications didn't load.",
        {},
        { timeout: 6000 },
      ),
    ).toBeInTheDocument();
  }, 10_000);
});
