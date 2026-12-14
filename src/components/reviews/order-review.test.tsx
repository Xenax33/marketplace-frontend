import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { OrderReview } from "@/components/reviews/order-review";
import { RatingSummary } from "@/components/reviews/stars";
import type { OrderDetail } from "@/lib/queries/orders";
import { renderWithProviders } from "@/test/render";

const order: OrderDetail = {
  id: 41,
  status: "delivered",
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
    method: "cod",
    status: "paid",
    amount: "700.00",
    card_last4: "",
    transaction_id: "",
    paid_at: "2026-12-12T10:00:00Z",
  },
  status_history: [],
  review: null,
};

describe("OrderReview", () => {
  it("invites the buyer to review a delivered order", () => {
    renderWithProviders(<OrderReview role="buyer" order={order} />);

    expect(
      screen.getByRole("button", { name: "Leave a review" }),
    ).toBeInTheDocument();
  });

  it.each([
    ["the seller", "seller" as const, order],
    [
      "an undelivered order",
      "buyer" as const,
      { ...order, status: "dispatched" as const },
    ],
  ])("doesn't invite a review from %s", (_, role, detail) => {
    renderWithProviders(<OrderReview role={role} order={detail} />);

    expect(
      screen.queryByRole("button", { name: "Leave a review" }),
    ).not.toBeInTheDocument();
  });

  it("shows the posted review to the seller", () => {
    renderWithProviders(
      <OrderReview
        role="seller"
        order={{
          ...order,
          review: {
            id: 3,
            rating: 5,
            comment: "Fast and friendly.",
            created_at: "2026-12-12T12:00:00Z",
          },
        }}
      />,
    );

    expect(
      screen.getByRole("heading", { name: "Buyer's review" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "5 out of 5 stars" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Fast and friendly.")).toBeInTheDocument();
  });
});

describe("RatingSummary", () => {
  it("shows the average and count", () => {
    renderWithProviders(<RatingSummary average={4.3} count={12} />);

    expect(screen.getByText("4.3")).toBeInTheDocument();
    expect(screen.getByText("(12 reviews)")).toBeInTheDocument();
  });

  it("says when there are no reviews yet", () => {
    renderWithProviders(<RatingSummary average={null} count={0} />);

    expect(screen.getByText("No reviews yet")).toBeInTheDocument();
  });
});
