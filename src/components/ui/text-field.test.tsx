import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { TextField } from "@/components/ui/text-field";

describe("TextField", () => {
  it("describes the input with its hint", () => {
    render(<TextField label="Username" hint="No spaces." />);

    expect(screen.getByLabelText("Username")).toHaveAccessibleDescription(
      "No spaces.",
    );
  });

  it("describes the input with both the hint and the error", () => {
    render(
      <TextField
        label="Username"
        hint="No spaces."
        error="Choose a username."
      />,
    );

    expect(screen.getByLabelText("Username")).toHaveAccessibleDescription(
      "No spaces. Choose a username.",
    );
  });

  it("has no description without a hint or error", () => {
    render(<TextField label="Username" />);

    expect(screen.getByLabelText("Username")).not.toHaveAttribute(
      "aria-describedby",
    );
  });
});
