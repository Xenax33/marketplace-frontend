import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { OrderTimeline } from "@/components/orders/order-timeline";
import type { OrderDetail } from "@/lib/queries/orders";

const history: OrderDetail["status_history"] = [
  {
    from_status: "",
    to_status: "pending",
    changed_by: "buyer",
    created_at: "2026-12-10T12:00:00Z",
  },
  {
    from_status: "pending",
    to_status: "confirmed",
    changed_by: "seller",
    created_at: "2026-12-10T13:00:00Z",
  },
];

describe("OrderTimeline", () => {
  it("names who changed the status, except on the entry that created the order", () => {
    render(<OrderTimeline history={history} />);

    const [created, confirmed] = screen.getAllByRole("listitem");

    expect(created).not.toHaveTextContent("by @");
    expect(confirmed).toHaveTextContent("by @seller");
  });
});
