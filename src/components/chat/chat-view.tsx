"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";

import { cn } from "cn";
import { ImageOff, MessageCircleOff } from "lucide-react";
import { AnimatePresence, m } from "motion/react";

import { MessageComposer } from "@/components/chat/message-composer";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api/api-error";
import { formatPrice } from "@/lib/format";
import { springs } from "@/lib/motion/springs";
import type { Message } from "@/lib/queries/chat";
import {
  useConversation,
  useMarkConversationRead,
  useMessageHistory,
  useNewMessagePolling,
  useSendMessage,
} from "@/lib/queries/chat";
import { useMyProfile } from "@/lib/queries/profile";

const timeFormat = new Intl.DateTimeFormat("en", {
  hour: "numeric",
  minute: "2-digit",
});

const listingStatusNotes = {
  active: null,
  hidden: "The seller has hidden this listing.",
  sold_out: "This listing is sold out.",
} as const;

export function ChatSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      <Skeleton className="h-16 rounded-card" />
      <Skeleton className="h-12 w-2/3 self-start rounded-[20px]" />
      <Skeleton className="h-12 w-1/2 self-end rounded-[20px]" />
    </div>
  );
}

function withoutDuplicates(messages: Message[]) {
  const seenIds = new Set<number>();

  return messages.filter(({ id }) => {
    if (seenIds.has(id)) {
      return false;
    }

    seenIds.add(id);
    return true;
  });
}

export function ChatView({ conversationId }: { conversationId: number }) {
  const { data: profile } = useMyProfile();
  const {
    data: conversation,
    error,
    refetch: refetchConversation,
  } = useConversation(conversationId);
  const history = useMessageHistory(conversationId);
  const sendMessage = useSendMessage(conversationId);
  const markRead = useMarkConversationRead(conversationId);
  const endRef = useRef<HTMLDivElement>(null);
  const markedNewestIdRef = useRef<number | undefined>(undefined);

  const newestFirst = withoutDuplicates(
    history.data?.pages.flatMap((page) => page.results) ?? [],
  );
  const messages = newestFirst.toReversed();
  const newestId = newestFirst[0]?.id;
  const hasUnreadFromThem = newestFirst.some(
    (message) => !message.is_mine && !message.is_read,
  );
  const { mutate: markConversationRead } = markRead;

  useNewMessagePolling(conversationId, newestId);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [newestId]);

  useEffect(() => {
    function markReadIfVisible() {
      if (hasUnreadFromThem && document.visibilityState === "visible") {
        markConversationRead();
      }
    }

    if (markedNewestIdRef.current !== newestId) {
      markedNewestIdRef.current = newestId;
      markReadIfVisible();
    }

    document.addEventListener("visibilitychange", markReadIfVisible);

    return () => {
      document.removeEventListener("visibilitychange", markReadIfVisible);
    };
  }, [hasUnreadFromThem, newestId, markConversationRead]);

  if (error instanceof ApiError && error.status === 404) {
    return (
      <>
        <PageHeader title="Chat" backHref="/chats" backLabel="Back to chats" />
        <div className="flex flex-col items-start gap-3 rounded-card bg-card p-6">
          <MessageCircleOff className="size-8 text-sprout" aria-hidden="true" />
          <p className="text-muted-foreground">
            This chat doesn&apos;t exist or isn&apos;t yours.
          </p>
        </div>
      </>
    );
  }

  if ((!conversation && error) || (!history.data && history.isError)) {
    return (
      <>
        <PageHeader title="Chat" backHref="/chats" backLabel="Back to chats" />
        <div className="flex flex-col items-start gap-3">
          <FormAlert message="This chat didn't load." />
          <Button
            variant="glass"
            onClick={() => {
              void refetchConversation();
              void history.refetch();
            }}
          >
            Try again
          </Button>
        </div>
      </>
    );
  }

  if (!conversation || !history.data) {
    return <ChatSkeleton />;
  }

  const counterpart =
    conversation.buyer.username === profile?.username
      ? conversation.seller
      : conversation.buyer;
  const { listing } = conversation;
  const listingNote = listingStatusNotes[listing.status];

  async function send(body: string) {
    return sendMessage
      .mutateAsync(body)
      .then(() => true)
      .catch(() => false);
  }

  return (
    <>
      <PageHeader
        title={`@${counterpart.username}`}
        backHref="/chats"
        backLabel="Back to chats"
      />
      <Link
        href={`/listings/${listing.id}`}
        className="flex items-center gap-3 rounded-card bg-card p-3 transition-colors hover:bg-white/5"
      >
        <div className="relative size-12 shrink-0 overflow-hidden rounded-[10px] bg-pine">
          {listing.cover_image ? (
            <Image
              src={listing.cover_image}
              alt=""
              fill
              sizes="48px"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-lichen">
              <ImageOff className="size-4" aria-hidden="true" />
            </div>
          )}
        </div>
        <div className="flex min-w-0 flex-col">
          <span className="truncate font-medium">{listing.title}</span>
          <span className="text-sm text-muted-foreground tabular-nums">
            {formatPrice(listing.price)}
          </span>
        </div>
      </Link>
      {listingNote && (
        <p className="text-sm text-muted-foreground">{listingNote}</p>
      )}
      {history.isFetchNextPageError && (
        <FormAlert message="Older messages didn't load." />
      )}
      {history.hasNextPage && (
        <Button
          variant="ghost"
          className="self-center"
          disabled={history.isFetchingNextPage}
          onClick={() => void history.fetchNextPage()}
        >
          {history.isFetchingNextPage ? "Loading…" : "Show older messages"}
        </Button>
      )}
      <ol aria-label="Messages" className="flex flex-col gap-2">
        <AnimatePresence initial={false}>
          {messages.map((message) => (
            <m.li
              key={message.id}
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={springs.sheet}
              className={cn(
                "flex max-w-[80%] flex-col gap-0.5",
                message.is_mine ? "items-end self-end" : "self-start",
              )}
            >
              <span className="sr-only">
                {message.is_mine ? "You:" : `@${counterpart.username}:`}
              </span>
              <p
                className={cn(
                  "rounded-[20px] px-4 py-2.5 break-words whitespace-pre-line",
                  message.is_mine
                    ? "rounded-br-md bg-primary text-primary-foreground"
                    : "rounded-bl-md bg-card",
                )}
              >
                {message.body}
              </p>
              <time
                dateTime={message.created_at}
                suppressHydrationWarning
                className="px-1 text-xs text-muted-foreground"
              >
                {timeFormat.format(new Date(message.created_at))}
              </time>
            </m.li>
          ))}
        </AnimatePresence>
      </ol>
      <div ref={endRef} />
      {sendMessage.isError && (
        <FormAlert message="Your message didn't send. Try again." />
      )}
      <div className="sticky bottom-[calc(env(safe-area-inset-bottom)+6.25rem)] rounded-[32px] glass p-2 md:bottom-4">
        <MessageComposer isSending={sendMessage.isPending} onSend={send} />
      </div>
    </>
  );
}
