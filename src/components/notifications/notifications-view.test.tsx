import { screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { NotificationsLink } from "@/components/notifications/notifications-link";
import { NotificationsView } from "@/components/notifications/notifications-view";
import { sessionStore } from "@/lib/session/session-store";
import { server } from "@/test/msw/server";
import { renderWithProviders } from "@/test/render";

const notificationsUrl = "http://localhost:8000/api/notifications/";

const unreadOrder = {
  id: 1,
  notification_type: "new_order",
  message: "New order 41 from @saad.",
  order: 41,
  conversation: null,
  product: null,
  is_read: false,
  created_at: "2026-12-11T10:00:00Z",
};

describe("NotificationsView", () => {
  const requestedReadFilters: (string | null)[] = [];

  beforeEach(() => {
    requestedReadFilters.length = 0;
    sessionStore.setAuthenticated("access");
    server.use(
      http.get(`${notificationsUrl}unread-count/`, () =>
        HttpResponse.json({ unread_count: 1 }),
      ),
      http.get(notificationsUrl, ({ request }) => {
        requestedReadFilters.push(
          new URL(request.url).searchParams.get("is_read"),
        );
        return HttpResponse.json({
          count: 1,
          next: null,
          results: [unreadOrder],
        });
      }),
    );
  });

  afterEach(() => {
    sessionStore.setAnonymous();
  });

  it("opens the related sale and marks the notification read", async () => {
    let patchBody: unknown = null;
    server.use(
      http.patch(`${notificationsUrl}1/`, async ({ request }) => {
        patchBody = await request.json();
        return HttpResponse.json({ ...unreadOrder, is_read: true });
      }),
    );
    const { user } = renderWithProviders(<NotificationsView />);

    const row = await screen.findByRole("link", { name: /New order 41/ });
    expect(row).toHaveAttribute("href", "/sales/41");
    expect(row).toHaveTextContent("Unread");
    await user.click(row);

    await waitFor(() => expect(patchBody).toEqual({ is_read: true }));
  });

  it("marks everything read in one request", async () => {
    let markAllRequests = 0;
    server.use(
      http.post(`${notificationsUrl}mark-all-read/`, () => {
        markAllRequests += 1;
        return HttpResponse.json({ marked_read: 1 });
      }),
    );
    const { user } = renderWithProviders(<NotificationsView />);

    await user.click(
      await screen.findByRole("button", { name: "Mark all as read" }),
    );

    await waitFor(() => expect(markAllRequests).toBe(1));
  });

  it("asks the API for unread notifications only on the Unread tab", async () => {
    const { user } = renderWithProviders(<NotificationsView />);

    await screen.findByRole("link", { name: /New order 41/ });
    await user.click(screen.getByRole("button", { name: "Unread" }));

    await waitFor(() => expect(requestedReadFilters).toEqual([null, "false"]));
  });
});

describe("NotificationsLink", () => {
  beforeEach(() => {
    sessionStore.setAuthenticated("access");
  });

  afterEach(() => {
    sessionStore.setAnonymous();
  });

  it("announces the unread count", async () => {
    server.use(
      http.get(`${notificationsUrl}unread-count/`, () =>
        HttpResponse.json({ unread_count: 3 }),
      ),
    );
    renderWithProviders(<NotificationsLink />);

    expect(
      await screen.findByRole("link", { name: "Notifications, 3 unread" }),
    ).toHaveAttribute("href", "/notifications");
  });
});
