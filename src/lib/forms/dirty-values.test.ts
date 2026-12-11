import { describe, expect, it } from "vitest";

import { dirtyValues } from "@/lib/forms/dirty-values";

describe("dirtyValues", () => {
  const values = { username: "saad", bio: "", email: "saad@example.com" };

  it("keeps only the fields the user changed", () => {
    expect(dirtyValues(values, { email: true })).toEqual({
      email: "saad@example.com",
    });
  });

  it("keeps a field the user cleared, so the API clears it too", () => {
    expect(dirtyValues(values, { bio: true })).toEqual({ bio: "" });
  });

  it("ignores fields marked as not dirty", () => {
    expect(dirtyValues(values, { username: false })).toEqual({});
  });
});
