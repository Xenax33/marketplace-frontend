import { act, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { InstallPrompt } from "@/components/pwa/install-prompt";
import { renderWithProviders } from "@/test/render";

function fireInstallPrompt() {
  const event = Object.assign(new Event("beforeinstallprompt"), {
    prompt: vi.fn(() => Promise.resolve()),
    userChoice: Promise.resolve({ outcome: "accepted" as const }),
  });
  act(() => {
    window.dispatchEvent(event);
  });
  return event;
}

function stubDisplayMode(isStandalone: boolean) {
  window.matchMedia = vi.fn(
    (query: string) =>
      ({
        matches: query.includes("standalone") && isStandalone,
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }) as unknown as MediaQueryList,
  );
}

describe("InstallPrompt", () => {
  beforeEach(() => {
    localStorage.clear();
    stubDisplayMode(false);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it("stays quiet on the first visit", () => {
    renderWithProviders(<InstallPrompt />);

    fireInstallPrompt();

    expect(screen.queryByRole("complementary")).not.toBeInTheDocument();
  });

  it("offers installing from the second visit and opens the browser prompt", async () => {
    localStorage.setItem("grove.visits", "1");
    const { user } = renderWithProviders(<InstallPrompt />);

    const event = fireInstallPrompt();
    await user.click(await screen.findByRole("button", { name: "Install" }));

    expect(event.prompt).toHaveBeenCalled();
  });

  it("remembers a dismissal", async () => {
    localStorage.setItem("grove.visits", "1");
    const { user } = renderWithProviders(<InstallPrompt />);

    fireInstallPrompt();
    await user.click(await screen.findByRole("button", { name: "Not now" }));

    expect(localStorage.getItem("grove.install-dismissed")).toBe("1");
    expect(
      screen.queryByRole("complementary", { name: "Install Grove" }),
    ).not.toBeInTheDocument();
  });

  it("never shows inside the installed app", () => {
    localStorage.setItem("grove.visits", "5");
    stubDisplayMode(true);
    renderWithProviders(<InstallPrompt />);

    fireInstallPrompt();

    expect(
      screen.queryByRole("complementary", { name: "Install Grove" }),
    ).not.toBeInTheDocument();
  });
});
