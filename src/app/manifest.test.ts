import { describe, expect, it } from "vitest";

import manifest from "@/app/manifest";

describe("manifest", () => {
  it("doesn't lock the installed app to one orientation", () => {
    expect(manifest().orientation).toBeUndefined();
  });
});
