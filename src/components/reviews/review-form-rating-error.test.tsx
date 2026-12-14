import { screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { ReviewForm } from "@/components/reviews/review-form";
import { sessionStore } from "@/lib/session/session-store";
import { renderWithProviders } from "@/test/render";

describe("ReviewForm missing rating", () => {
  beforeEach(() => {
    sessionStore.setAuthenticated("access");
  });

  afterEach(() => {
    sessionStore.setAnonymous();
  });

  it("moves focus to the stars and announces the error", async () => {
    const { user } = renderWithProviders(
      <ReviewForm orderId={41} onSaved={() => {}} />,
    );

    await user.type(
      screen.getByLabelText("Your review"),
      "Exactly as described.",
    );
    await user.click(screen.getByRole("button", { name: "Post review" }));

    const firstStar = screen.getByRole("radio", { name: /1 star, Terrible/ });
    expect(firstStar).toHaveFocus();
    expect(firstStar).toHaveAccessibleDescription(
      "Choose a rating from 1 to 5 stars.",
    );
  });
});
