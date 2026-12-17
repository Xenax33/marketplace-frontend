import { screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ReviewForm } from "@/components/reviews/review-form";
import { sessionStore } from "@/lib/session/session-store";
import { server } from "@/test/msw/server";
import { renderWithProviders } from "@/test/render";

const reviewUrl = "http://localhost:8000/api/reviews/orders/41/";

describe("ReviewForm", () => {
  beforeEach(() => {
    sessionStore.setAuthenticated("access");
  });

  afterEach(() => {
    sessionStore.setAnonymous();
  });

  it("posts the chosen rating and comment", async () => {
    let sentBody: unknown = null;
    server.use(
      http.post(reviewUrl, async ({ request }) => {
        sentBody = await request.json();
        return HttpResponse.json({}, { status: 201 });
      }),
    );
    const onSaved = vi.fn();
    const { user } = renderWithProviders(
      <ReviewForm orderId={41} onSaved={onSaved} />,
    );

    await user.click(screen.getByRole("radio", { name: /4 stars, Good/ }));
    await user.type(
      screen.getByLabelText("Your review"),
      "Exactly as described.",
    );
    await user.click(screen.getByRole("button", { name: "Post review" }));

    await waitFor(() => expect(onSaved).toHaveBeenCalled());
    expect(sentBody).toEqual({ rating: 4, comment: "Exactly as described." });
  });

  it("asks for a rating before posting", async () => {
    const { user } = renderWithProviders(
      <ReviewForm orderId={41} onSaved={vi.fn()} />,
    );

    await user.type(screen.getByLabelText("Your review"), "Great seller.");
    await user.click(screen.getByRole("button", { name: "Post review" }));

    expect(
      await screen.findByText("Choose a rating from 1 to 5 stars."),
    ).toBeInTheDocument();
  });

  it("shows when the order was already reviewed", async () => {
    server.use(
      http.post(reviewUrl, () =>
        HttpResponse.json(
          { non_field_errors: ["You have already reviewed this order."] },
          { status: 400 },
        ),
      ),
    );
    const { user } = renderWithProviders(
      <ReviewForm orderId={41} onSaved={vi.fn()} />,
    );

    await user.click(screen.getByRole("radio", { name: /5 stars/ }));
    await user.type(screen.getByLabelText("Your review"), "Great.");
    await user.click(screen.getByRole("button", { name: "Post review" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "You have already reviewed this order.",
    );
  });
});
