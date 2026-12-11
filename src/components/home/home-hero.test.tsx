import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { HomeHero } from "@/components/home/home-hero";

describe("HomeHero", () => {
  it("shows the app name as the main heading", () => {
    render(<HomeHero />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Grove" }),
    ).toBeInTheDocument();
  });

  it("links to browsing and selling", () => {
    render(<HomeHero />);

    expect(
      screen.getByRole("link", { name: "Browse listings" }),
    ).toHaveAttribute("href", "/search");
    expect(screen.getByRole("link", { name: "Sell an item" })).toHaveAttribute(
      "href",
      "/sell",
    );
  });
});
