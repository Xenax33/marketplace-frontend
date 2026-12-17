import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { NotificationsView } from "@/components/notifications/notifications-view";
import { genericErrorMessage } from "@/lib/forms/apply-api-errors";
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
  is_read: false,
  created_at: "2026-12-11T10:00:00Z",
};

describe("NotificationsView mark all as read", () => {
  beforeEach(() => {
    sessionStore.setAuthenticated("access");
  });

  afterEach(() => {
    sessionStore.setAnonymous();
  });

  it("tells the user when marking everything as read fails", async () => {
    server.use(
      http.get(`${notificationsUrl}unread-count/`, () =>
        HttpResponse.json({ unread_count: 1 }),
      ),
      http.get(notificationsUrl, () =>
        HttpResponse.json({
          count: 1,
          next: null,
          previous: null,
          results: [notification],
        }),
      ),
      http.post(`${notificationsUrl}mark-all-read/`, () =>
        HttpResponse.json({ detail: "Server error." }, { status: 500 }),
      ),
    );

    const { user } = renderWithProviders(<NotificationsView />);
    await user.click(
      await screen.findByRole("button", { name: "Mark all as read" }),
    );

    expect(await screen.findByText(genericErrorMessage)).toBeInTheDocument();
  });
});
