import { screen, waitFor, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { OrderActions } from "@/components/orders/order-actions";
import type { OrderDetail } from "@/lib/queries/orders";
import { sessionStore } from "@/lib/session/session-store";
import { server } from "@/test/msw/server";
import { renderWithProviders } from "@/test/render";

const backend = "http://localhost:8000";

const order: OrderDetail = {
  id: 41,
  status: "pending",
  total_amount: "700.00",
  buyer: { username: "saad", avatar: null },
  seller: { username: "ali", avatar: null },
  items: [],
  created_at: "2026-12-11T10:00:00Z",
  shipping_address: {
    full_name: "Saad Akbar",
    phone_number: "+923001234567",
    line1: "House 12",
    line2: "",
    city: "Lahore",
    state: "",
    postal_code: "",
    country: "PK",
  },
  payment: {
    method: "card",
    status: "paid",
    amount: "700.00",
    card_last4: "4242",
    transaction_id: "mock_1",
    paid_at: "2026-12-11T10:00:00Z",
  },
  status_history: [],
  review: null,
};

describe("OrderActions", () => {
  beforeEach(() => {
    sessionStore.setAuthenticated("access");
  });

  afterEach(() => {
    sessionStore.setAnonymous();
  });

  it("lets the seller confirm a pending order", async () => {
    let patchBody: unknown = null;
    server.use(
      http.patch(`${backend}/api/orders/sales/41/`, async ({ request }) => {
        patchBody = await request.json();
        return HttpResponse.json({ ...order, status: "confirmed" });
      }),
    );
    const { user } = renderWithProviders(
      <OrderActions role="seller" order={order} />,
    );

    await user.click(screen.getByRole("button", { name: "Confirm order" }));

    await waitFor(() => expect(patchBody).toEqual({ status: "confirmed" }));
  });

  it("asks before cancelling and mentions the refund", async () => {
    let patchBody: unknown = null;
    server.use(
      http.patch(`${backend}/api/orders/41/`, async ({ request }) => {
        patchBody = await request.json();
        return HttpResponse.json({ ...order, status: "cancelled" });
      }),
    );
    const { user } = renderWithProviders(
      <OrderActions role="buyer" order={order} />,
    );

    await user.click(screen.getByRole("button", { name: "Cancel order" }));
    const dialog = await screen.findByRole("alertdialog");
    expect(dialog).toHaveTextContent("The card payment is refunded.");
    expect(patchBody).toBeNull();

    await user.click(
      within(dialog).getByRole("button", { name: "Cancel order" }),
    );

    await waitFor(() => expect(patchBody).toEqual({ status: "cancelled" }));
  });

  it("offers the buyer nothing once the seller has confirmed", () => {
    renderWithProviders(
      <OrderActions role="buyer" order={{ ...order, status: "confirmed" }} />,
    );

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("explains when the other side changed the order first", async () => {
    server.use(
      http.patch(`${backend}/api/orders/sales/41/`, () =>
        HttpResponse.json(
          { status: ["Can't change a cancelled order to confirmed."] },
          { status: 400 },
        ),
      ),
    );
    const { user } = renderWithProviders(
      <OrderActions role="seller" order={order} />,
    );

    await user.click(screen.getByRole("button", { name: "Confirm order" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Can't change a cancelled order to confirmed.",
    );
  });
});
