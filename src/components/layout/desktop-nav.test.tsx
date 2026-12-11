import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { DesktopNavView } from "@/components/layout/desktop-nav";

describe("DesktopNavView", () => {
  it("shows the five primary links", () => {
    render(<DesktopNavView activeHref="/" />);

    const links = screen.getAllByRole("link").map((link) => link.textContent);

    expect(links).toEqual(["Home", "Search", "Sell", "Chats", "Account"]);
  });

  it("highlights the active link as the current page", () => {
    render(<DesktopNavView activeHref="/chats" />);

    const chats = screen.getByRole("link", { name: "Chats" });

    expect(chats).toHaveAttribute("aria-current", "page");
    expect(chats).toHaveClass("text-sprout");
    expect(screen.getByRole("link", { name: "Home" })).not.toHaveAttribute(
      "aria-current",
    );
  });

  it("keeps the primary action style when Sell is active", () => {
    render(<DesktopNavView activeHref="/sell" />);

    const sell = screen.getByRole("link", { name: "Sell" });

    expect(sell).toHaveAttribute("aria-current", "page");
    expect(sell).toHaveClass("bg-primary");
    expect(sell).not.toHaveClass("text-sprout");
  });

  it("marks no link while the path is unknown", () => {
    render(<DesktopNavView activeHref={null} />);

    for (const link of screen.getAllByRole("link")) {
      expect(link).not.toHaveAttribute("aria-current");
    }
  });
});
