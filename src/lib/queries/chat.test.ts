import { describe, expect, it } from "vitest";

import type { Message, MessageHistory } from "@/lib/queries/chat";
import { withNewerMessages } from "@/lib/queries/chat";

function message(id: number): Message {
  return {
    id,
    body: `Message ${id}`,
    is_mine: false,
    is_read: false,
    created_at: "2026-12-11T10:00:00Z",
  };
}

const history: MessageHistory = {
  pageParams: [1, 2],
  pages: [
    { count: 3, next: "page-2", results: [message(3), message(2)] },
    { count: 3, next: null, results: [message(1)] },
  ],
};

describe("withNewerMessages", () => {
  it("puts newer messages at the front of the first page", () => {
    const updated = withNewerMessages(history, [message(5), message(4)]);

    expect(updated?.pages[0]?.results.map(({ id }) => id)).toEqual([
      5, 4, 3, 2,
    ]);
    expect(updated?.pages[1]).toBe(history.pages[1]);
  });

  it("ignores messages it already has, so polling can't duplicate them", () => {
    expect(withNewerMessages(history, [message(3)])).toBe(history);
  });

  it("leaves an unloaded history alone", () => {
    expect(withNewerMessages(undefined, [message(4)])).toBeUndefined();
  });
});
