import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { SellerReviews } from "@/components/reviews/seller-reviews";
import type { Review } from "@/lib/queries/reviews";
import { server } from "@/test/msw/server";
import { renderWithProviders } from "@/test/render";

const reviewsUrl = "http://localhost:8000/api/reviews/sellers/ali/";
const retryTimeout = { timeout: 6000 };

const review: Review = {
  id: 7,
  rating: 5,
  comment: "Fast and friendly.",
  buyer: { username: "saad", avatar: null },
  created_at: "2026-12-11T10:00:00Z",
};

function failing() {
  return HttpResponse.json({ detail: "Server error." }, { status: 500 });
}

describe("SellerReviews load errors", () => {
  it("lets the visitor retry when the reviews don't load", async () => {
    server.use(http.get(reviewsUrl, failing));

    renderWithProviders(<SellerReviews username="ali" />);

    expect(
      await screen.findByText("Reviews didn't load.", {}, retryTimeout),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try again" })).toBeVisible();
  }, 10_000);

  it("says so when showing more reviews fails", async () => {
    server.use(
      http.get(reviewsUrl, ({ request }) =>
        new URL(request.url).searchParams.get("page") === "2"
          ? failing()
          : HttpResponse.json({
              count: 2,
              next: `${reviewsUrl}?page=2`,
              previous: null,
              results: [review],
            }),
      ),
    );

    const { user } = renderWithProviders(<SellerReviews username="ali" />);
    await user.click(
      await screen.findByRole("button", { name: "Show more reviews" }),
    );

    expect(
      await screen.findByText("More reviews didn't load.", {}, retryTimeout),
    ).toBeInTheDocument();
  }, 10_000);
});
