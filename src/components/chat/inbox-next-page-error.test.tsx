import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { Inbox } from "@/components/chat/inbox";
import type { Conversation } from "@/lib/queries/chat";
import { sessionStore } from "@/lib/session/session-store";
import { server } from "@/test/msw/server";
import { renderWithProviders } from "@/test/render";

const backend = "http://localhost:8000";
const conversationsUrl = `${backend}/api/chat/conversations/`;

const conversation: Conversation = {
  id: 4,
  product: {
    id: 9,
    title: "Road bike",
    price: "350.00",
    status: "active",
    cover_image: "",
  },
  buyer: { username: "saad", avatar: null },
  seller: { username: "ali", avatar: null },
  last_message: {
    body: "Yes, still available.",
    is_mine: false,
    created_at: "2026-12-11T10:01:00Z",
  },
  unread_count: 0,
};

describe("Inbox next page", () => {
  beforeEach(() => {
    sessionStore.setAuthenticated("access");
  });

  afterEach(() => {
    sessionStore.setAnonymous();
  });

  it("says so when showing more chats fails", async () => {
    server.use(
      http.get(`${backend}/api/users/me/`, () =>
        HttpResponse.json({
          phone_number: "+923001234567",
          username: "saad",
          date_joined: "2026-01-01T00:00:00Z",
        }),
      ),
      http.get(conversationsUrl, ({ request }) =>
        new URL(request.url).searchParams.get("page") === "2"
          ? HttpResponse.json({ detail: "Server error." }, { status: 500 })
          : HttpResponse.json({
              count: 2,
              next: `${conversationsUrl}?page=2`,
              previous: null,
              results: [conversation],
            }),
      ),
    );

    const { user } = renderWithProviders(<Inbox />);
    await user.click(await screen.findByRole("button", { name: "Show more" }));

    expect(
      await screen.findByText("More chats didn't load.", {}, { timeout: 6000 }),
    ).toBeInTheDocument();
  }, 10_000);
});
