import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import GlobalError from "@/app/global-error";

describe("GlobalError", () => {
  it("explains the failure and retries on request", async () => {
    const retry = vi.fn();
    const user = userEvent.setup();
    render(<GlobalError retry={retry} />, { container: document });

    expect(
      screen.getByRole("heading", { level: 1, name: "Grove didn't load" }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Try again" }));

    expect(retry).toHaveBeenCalledOnce();
  });
});
