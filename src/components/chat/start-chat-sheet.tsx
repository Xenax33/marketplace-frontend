"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { z } from "zod";

import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { Sheet } from "@/components/ui/sheet";
import { TextAreaField } from "@/components/ui/text-area-field";
import { ApiError } from "@/lib/api/api-error";
import { genericErrorMessage } from "@/lib/forms/apply-api-errors";
import { useStartConversation } from "@/lib/queries/chat";

const startChatErrorSchema = z.record(z.string(), z.array(z.string()));

function startChatErrorMessage(error: unknown) {
  const parsed = startChatErrorSchema.safeParse(
    error instanceof ApiError ? error.body : null,
  );

  return parsed.success
    ? Object.values(parsed.data).flat().join(" ") || genericErrorMessage
    : genericErrorMessage;
}

type StartChatSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  listingId: number;
  sellerUsername: string;
};

export function StartChatSheet({
  open,
  onOpenChange,
  listingId,
  sellerUsername,
}: StartChatSheetProps) {
  const router = useRouter();
  const startConversation = useStartConversation();
  const [body, setBody] = useState("Hi, is this still available?");
  const trimmed = body.trim();

  async function send() {
    const conversation = await startConversation
      .mutateAsync({ listingId, body: trimmed })
      .catch(() => null);

    if (conversation) {
      router.push(`/chats/${conversation.id}`);
    }
  }

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title={`Message @${sellerUsername}`}
      description="Ask about condition, pickup or anything else."
    >
      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          void send();
        }}
      >
        <TextAreaField
          label="Message"
          rows={4}
          maxLength={2000}
          value={body}
          onChange={(event) => setBody(event.target.value)}
        />
        {startConversation.isError && (
          <FormAlert message={startChatErrorMessage(startConversation.error)} />
        )}
        <Button
          type="submit"
          size="lg"
          disabled={!trimmed || startConversation.isPending}
        >
          {startConversation.isPending ? "Sending…" : "Send message"}
        </Button>
      </form>
    </Sheet>
  );
}
