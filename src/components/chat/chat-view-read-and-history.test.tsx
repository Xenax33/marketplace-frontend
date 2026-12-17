import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { ChatView } from "@/components/chat/chat-view";
import type { Conversation, Message } from "@/lib/queries/chat";
import { sessionStore } from "@/lib/session/session-store";
import { server } from "@/test/msw/server";
import { renderWithProviders } from "@/test/render";

const backend = "http://localhost:8000";
const conversationUrl = `${backend}/api/chat/conversations/4/`;
const messagesUrl = `${backend}/api/chat/conversations/4/messages/`;
const pageSize = 20;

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
    body: "Message 1",
    is_mine: false,
    created_at: "2026-12-11T10:00:00Z",
  },
  unread_count: 1,
};

function message(id: number, overrides: Partial<Message> = {}): Message {
  return {
    id,
    body: `Message ${id}`,
    is_mine: false,
    is_read: true,
    created_at: "2026-12-11T10:00:00Z",
    ...overrides,
  };
}

function serveConversation(stored: Message[]) {
  server.use(
    http.get(`${backend}/api/users/me/`, () =>
      HttpResponse.json({
        phone_number: "+923001234567",
        username: "saad",
        date_joined: "2026-01-01T00:00:00Z",
      }),
    ),
    http.get(conversationUrl, () => HttpResponse.json(conversation)),
    http.get(messagesUrl, ({ request }) => {
      const params = new URL(request.url).searchParams;
      const newestFirst = stored.toSorted((a, b) => b.id - a.id);

      if (params.has("after")) {
        const after = Number(params.get("after"));
        return HttpResponse.json({
          count: 0,
          next: null,
          previous: null,
          results: newestFirst.filter(({ id }) => id > after),
        });
      }

      const page = Number(params.get("page") ?? "1");
      const start = (page - 1) * pageSize;
      const hasMore = start + pageSize < newestFirst.length;

      return HttpResponse.json({
        count: newestFirst.length,
        next: hasMore ? `${messagesUrl}?page=${page + 1}` : null,
        previous: null,
        results: newestFirst.slice(start, start + pageSize),
      });
    }),
  );
}

describe("ChatView", () => {
  beforeEach(() => {
    sessionStore.setAuthenticated("access");
  });

  afterEach(() => {
    sessionStore.setAnonymous();
  });

  it("doesn't keep retrying when marking the chat as read fails", async () => {
    let readRequests = 0;
    serveConversation([message(1, { is_read: false })]);
    server.use(
      http.post(`${conversationUrl}read/`, () => {
        readRequests += 1;
        return HttpResponse.json({ detail: "Server error." }, { status: 500 });
      }),
    );

    renderWithProviders(<ChatView conversationId={4} />);
    await screen.findByText("Message 1");
    await new Promise((resolve) => setTimeout(resolve, 1500));

    expect(readRequests).toBeGreaterThan(0);
    expect(readRequests).toBeLessThanOrEqual(3);
  });

  it("shows every message once after sending and loading older messages", async () => {
    const stored = Array.from({ length: 25 }, (_, index) => message(index + 1));
    serveConversation(stored);
    server.use(
      http.post(messagesUrl, async ({ request }) => {
        const { body } = (await request.json()) as { body: string };
        const sent = message(stored.length + 1, { body, is_mine: true });
        stored.push(sent);
        return HttpResponse.json(sent, { status: 201 });
      }),
    );

    const { user } = renderWithProviders(<ChatView conversationId={4} />);
    await screen.findByText("Message 25");

    for (const body of ["Message 26", "Message 27", "Message 28"]) {
      await user.type(screen.getByRole("textbox", { name: "Message" }), body);
      await user.click(screen.getByRole("button", { name: "Send" }));
      await screen.findByText(body);
    }

    await user.click(
      screen.getByRole("button", { name: "Show older messages" }),
    );
    await screen.findByText("Message 1");

    for (let id = 1; id <= 28; id += 1) {
      expect(screen.getAllByText(`Message ${id}`)).toHaveLength(1);
    }
  });
});
