import { screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { StartChatSheet } from "@/components/chat/start-chat-sheet";
import { sessionStore } from "@/lib/session/session-store";
import { server } from "@/test/msw/server";
import { renderWithProviders } from "@/test/render";

const router = vi.hoisted(() => ({ push: vi.fn() }));

vi.mock("next/navigation", () => ({ useRouter: () => router }));

const conversationsUrl = "http://localhost:8000/api/chat/conversations/";

function renderSheet() {
  return renderWithProviders(
    <StartChatSheet
      open
      onOpenChange={vi.fn()}
      productId={9}
      sellerUsername="ali"
    />,
  );
}

describe("StartChatSheet", () => {
  beforeEach(() => {
    router.push.mockClear();
    sessionStore.setAuthenticated("access");
  });

  afterEach(() => {
    sessionStore.setAnonymous();
  });

  it("starts the chat with the prefilled question and opens it", async () => {
    let sentBody: unknown = null;
    server.use(
      http.post(conversationsUrl, async ({ request }) => {
        sentBody = await request.json();
        return HttpResponse.json({ id: 4 }, { status: 201 });
      }),
    );
    const { user } = renderSheet();

    await user.click(
      await screen.findByRole("button", { name: "Send message" }),
    );

    await waitFor(() => expect(router.push).toHaveBeenCalledWith("/chats/4"));
    expect(sentBody).toEqual({
      product: 9,
      body: "Hi, is this still available?",
    });
  });

  it("shows why a chat can't be started", async () => {
    server.use(
      http.post(conversationsUrl, () =>
        HttpResponse.json(
          { product: ["You can't start a chat about your own product."] },
          { status: 400 },
        ),
      ),
    );
    const { user } = renderSheet();

    await user.click(
      await screen.findByRole("button", { name: "Send message" }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "You can't start a chat about your own product.",
    );
    expect(router.push).not.toHaveBeenCalled();
  });
});
