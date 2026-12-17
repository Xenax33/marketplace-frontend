import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { Inbox } from "@/components/chat/inbox";
import { sessionStore } from "@/lib/session/session-store";
import { server } from "@/test/msw/server";
import { renderWithProviders } from "@/test/render";

const backend = "http://localhost:8000";

describe("Inbox", () => {
  beforeEach(() => {
    sessionStore.setAuthenticated("access");
    server.use(
      http.get(`${backend}/api/users/me/`, () =>
        HttpResponse.json({
          phone_number: "+923001234567",
          username: "ali",
          date_joined: "2026-01-01T00:00:00Z",
        }),
      ),
      http.get(`${backend}/api/chat/conversations/`, () =>
        HttpResponse.json({
          count: 1,
          next: null,
          results: [
            {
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
                is_mine: true,
                created_at: "2026-12-11T10:01:00Z",
              },
              unread_count: 2,
            },
          ],
        }),
      ),
    );
  });

  afterEach(() => {
    sessionStore.setAnonymous();
  });

  it("shows the other person, the product, the last message and unread count", async () => {
    renderWithProviders(<Inbox />);

    const row = await screen.findByRole("link", { name: /@saad/ });
    expect(row).toHaveAttribute("href", "/chats/4");
    expect(row).toHaveTextContent("Road bike");
    expect(row).toHaveTextContent("You: Yes, still available.");
    expect(row).toHaveTextContent("2 unread");
  });
});
