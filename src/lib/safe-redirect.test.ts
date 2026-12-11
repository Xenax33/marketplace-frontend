import { describe, expect, it } from "vitest";

import { safeRedirectPath } from "@/lib/safe-redirect";

describe("safeRedirectPath", () => {
  it("keeps a relative path on this site", () => {
    expect(safeRedirectPath("/cart?step=2")).toBe("/cart?step=2");
  });

  it.each([
    ["a missing value", null],
    ["an absolute URL", "https://evil.example"],
    ["a protocol-relative URL", "//evil.example"],
    ["a backslash trick", "/\\evil.example"],
    ["a path without a leading slash", "cart"],
  ])("falls back to home for %s", (_, candidate) => {
    expect(safeRedirectPath(candidate)).toBe("/");
  });
});
