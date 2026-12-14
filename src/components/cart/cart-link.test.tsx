import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, describe, expect, it } from "vitest";

import { CartLink } from "@/components/cart/cart-link";
import { sessionStore } from "@/lib/session/session-store";
import { server } from "@/test/msw/server";
import { renderWithProviders } from "@/test/render";

function cartWithItems(itemCount: number) {
  server.use(
    http.get("http://localhost:8000/api/cart/", () =>
      HttpResponse.json({ sellers: [], total: "0.00", item_count: itemCount }),
    ),
  );
}

describe("CartLink", () => {
  afterEach(() => {
    sessionStore.setAnonymous();
  });

  it.each([
    [1, "Cart, 1 item"],
    [3, "Cart, 3 items"],
  ])("names %i in its label", async (itemCount, label) => {
    sessionStore.setAuthenticated("access");
    cartWithItems(itemCount);

    renderWithProviders(<CartLink />);

    expect(await screen.findByRole("link", { name: label })).toBeVisible();
  });
});
