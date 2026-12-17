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
const retryTimeout = { timeout: 6000 };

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

const message: Message = {
  id: 2,
  body: "Yes, still available.",
  is_mine: false,
  is_read: true,
  created_at: "2026-12-11T10:01:00Z",
};

function failing() {
  return HttpResponse.json({ detail: "Server error." }, { status: 500 });
}

function messagePage(next: string | null) {
  return HttpResponse.json({
    count: 2,
    next,
    previous: null,
    results: [message],
  });
}

function noNewerMessages() {
  return HttpResponse.json({
    count: 0,
    next: null,
    previous: null,
    results: [],
  });
}

describe("ChatView load errors", () => {
  beforeEach(() => {
    sessionStore.setAuthenticated("access");
    server.use(
      http.get(`${backend}/api/users/me/`, () =>
        HttpResponse.json({
          phone_number: "+923001234567",
          username: "saad",
          date_joined: "2026-01-01T00:00:00Z",
        }),
      ),
    );
  });

  afterEach(() => {
    sessionStore.setAnonymous();
  });

  it("lets the user retry when the chat doesn't load", async () => {
    server.use(
      http.get(conversationUrl, failing),
      http.get(messagesUrl, ({ request }) =>
        new URL(request.url).searchParams.has("after")
          ? noNewerMessages()
          : messagePage(null),
      ),
    );

    renderWithProviders(<ChatView conversationId={4} />);

    expect(
      await screen.findByText("This chat didn't load.", {}, retryTimeout),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try again" })).toBeVisible();
  }, 10_000);

  it("lets the user retry when the messages don't load", async () => {
    server.use(
      http.get(conversationUrl, () => HttpResponse.json(conversation)),
      http.get(messagesUrl, failing),
    );

    renderWithProviders(<ChatView conversationId={4} />);

    expect(
      await screen.findByText("This chat didn't load.", {}, retryTimeout),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try again" })).toBeVisible();
  }, 10_000);

  it("says so when older messages don't load", async () => {
    server.use(
      http.get(conversationUrl, () => HttpResponse.json(conversation)),
      http.get(messagesUrl, ({ request }) => {
        const params = new URL(request.url).searchParams;

        if (params.has("after")) {
          return noNewerMessages();
        }

        return params.get("page") === "2"
          ? failing()
          : messagePage(`${messagesUrl}?page=2`);
      }),
    );

    const { user } = renderWithProviders(<ChatView conversationId={4} />);
    await user.click(
      await screen.findByRole("button", { name: "Show older messages" }),
    );

    expect(
      await screen.findByText("Older messages didn't load.", {}, retryTimeout),
    ).toBeInTheDocument();
  }, 10_000);
});
