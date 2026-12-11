import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { TabBarView } from "@/components/layout/tab-bar";
import { MotionProvider } from "@/components/providers/motion-provider";

describe("TabBarView", () => {
  it("shows the five primary tabs", () => {
    render(
      <MotionProvider>
        <TabBarView activeHref="/" />
      </MotionProvider>,
    );

    const tabs = screen.getAllByRole("link").map((link) => link.textContent);

    expect(tabs).toEqual(["Home", "Search", "Sell", "Chats", "Account"]);
  });

  it("marks only the active tab as the current page", () => {
    render(
      <MotionProvider>
        <TabBarView activeHref="/chats" />
      </MotionProvider>,
    );

    expect(screen.getByRole("link", { name: "Chats" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: "Home" })).not.toHaveAttribute(
      "aria-current",
    );
  });

  it("marks no tab while the path is unknown", () => {
    render(
      <MotionProvider>
        <TabBarView activeHref={null} />
      </MotionProvider>,
    );

    for (const link of screen.getAllByRole("link")) {
      expect(link).not.toHaveAttribute("aria-current");
    }
  });
});
