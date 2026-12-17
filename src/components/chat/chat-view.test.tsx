import { screen, waitFor, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { ChatView } from "@/components/chat/chat-view";
import { sessionStore } from "@/lib/session/session-store";
import { server } from "@/test/msw/server";
import { renderWithProviders } from "@/test/render";

const backend = "http://localhost:8000";
const messagesUrl = `${backend}/api/chat/conversations/4/messages/`;

const conversation = {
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
  unread_count: 1,
};

const history = [
  {
    id: 2,
    body: "Yes, still available.",
    is_mine: false,
    is_read: false,
    created_at: "2026-12-11T10:01:00Z",
  },
  {
    id: 1,
    body: "Hi, is this still available?",
    is_mine: true,
    is_read: true,
    created_at: "2026-12-11T10:00:00Z",
  },
];

function renderChat() {
  return renderWithProviders(<ChatView conversationId={4} />);
}

describe("ChatView", () => {
  let readRequests = 0;
  let newerAfter: string | null = null;

  beforeEach(() => {
    readRequests = 0;
    newerAfter = null;
    sessionStore.setAuthenticated("access");
    server.use(
      http.get(`${backend}/api/users/me/`, () =>
        HttpResponse.json({
          phone_number: "+923001234567",
          username: "saad",
          date_joined: "2026-01-01T00:00:00Z",
        }),
      ),
      http.get(`${backend}/api/chat/conversations/4/`, () =>
        HttpResponse.json(conversation),
      ),
      http.get(messagesUrl, ({ request }) => {
        const after = new URL(request.url).searchParams.get("after");
        if (after) {
          newerAfter = after;
          return HttpResponse.json({ count: 0, next: null, results: [] });
        }
        return HttpResponse.json({ count: 2, next: null, results: history });
      }),
      http.post(`${backend}/api/chat/conversations/4/read/`, () => {
        readRequests += 1;
        return HttpResponse.json({ marked_read: 1 });
      }),
    );
  });

  afterEach(() => {
    sessionStore.setAnonymous();
  });

  it("shows the conversation oldest first, from the buyer's side", async () => {
    renderChat();

    expect(
      await screen.findByRole("heading", { name: "@ali" }),
    ).toBeInTheDocument();
    const messages = within(screen.getByRole("list", { name: "Messages" }))
      .getAllByRole("listitem")
      .map((item) => item.textContent);
    expect(messages[0]).toContain("You:Hi, is this still available?");
    expect(messages[1]).toContain("@ali:Yes, still available.");
  });

  it("marks the other person's messages read while the chat is visible", async () => {
    renderChat();

    await waitFor(() => expect(readRequests).toBe(1));
  });

  it("polls for messages newer than the newest one it has", async () => {
    renderChat();

    await waitFor(() => expect(newerAfter).toBe("2"));
  });

  it("sends a message and shows it", async () => {
    let sentBody: unknown = null;
    server.use(
      http.post(messagesUrl, async ({ request }) => {
        sentBody = await request.json();
        return HttpResponse.json(
          {
            id: 3,
            body: "Can I pick it up today?",
            is_mine: true,
            is_read: false,
            created_at: "2026-12-11T10:02:00Z",
          },
          { status: 201 },
        );
      }),
    );
    const { user } = renderChat();

    await user.type(
      await screen.findByRole("textbox", { name: "Message" }),
      "Can I pick it up today?{Enter}",
    );

    expect(
      await screen.findByText("Can I pick it up today?"),
    ).toBeInTheDocument();
    expect(sentBody).toEqual({ body: "Can I pick it up today?" });
    expect(screen.getByRole("textbox", { name: "Message" })).toHaveValue("");
  });
});
