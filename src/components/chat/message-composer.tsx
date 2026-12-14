"use client";

import type { KeyboardEvent } from "react";
import { useState } from "react";

import { SendHorizontal } from "lucide-react";

import { Button } from "@/components/ui/button";

const maxMessageLength = 2000;

type MessageComposerProps = {
  isSending: boolean;
  onSend: (body: string) => Promise<boolean>;
};

export function MessageComposer({ isSending, onSend }: MessageComposerProps) {
  const [draft, setDraft] = useState("");
  const trimmed = draft.trim();

  async function send() {
    if (!trimmed || isSending) {
      return;
    }

    if (await onSend(trimmed)) {
      setDraft("");
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void send();
    }
  }

  return (
    <form
      className="flex items-end gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        void send();
      }}
    >
      <label className="flex-1">
        <span className="sr-only">Message</span>
        <textarea
          rows={1}
          value={draft}
          maxLength={maxMessageLength}
          placeholder="Write a message"
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          className="field-sizing-content max-h-36 min-h-12 w-full resize-none rounded-[24px] border border-input bg-pine-surface/70 px-4 py-3 text-base text-foreground outline-none placeholder:text-lichen focus-visible:border-sprout focus-visible:ring-3 focus-visible:ring-ring/30"
        />
      </label>
      <Button
        type="submit"
        size="icon"
        aria-label="Send"
        className="size-12"
        disabled={!trimmed || isSending}
      >
        <SendHorizontal aria-hidden="true" />
      </Button>
    </form>
  );
}
