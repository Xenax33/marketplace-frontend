"use client";

import Image from "next/image";
import Link from "next/link";

import { cn } from "cn";
import { ImageOff, MessagesSquare } from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { Button, buttonVariants } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { Skeleton } from "@/components/ui/skeleton";
import { formatRelativeTime } from "@/lib/format";
import type { Conversation } from "@/lib/queries/chat";
import { useConversations } from "@/lib/queries/chat";
import { useMyProfile } from "@/lib/queries/profile";

function counterpartOf(conversation: Conversation, myUsername?: string) {
  return conversation.buyer.username === myUsername
    ? conversation.seller
    : conversation.buyer;
}

function ConversationRow({
  conversation,
  myUsername,
}: {
  conversation: Conversation;
  myUsername?: string;
}) {
  const counterpart = counterpartOf(conversation, myUsername);
  const { last_message: lastMessage, unread_count: unreadCount } = conversation;
  const isUnread = unreadCount > 0;

  return (
    <Link
      href={`/chats/${conversation.id}`}
      className="flex items-center gap-3 rounded-card bg-card p-3 transition-colors hover:bg-white/5"
    >
      <div className="relative size-14 shrink-0 overflow-hidden rounded-[12px] bg-pine">
        {conversation.listing.cover_image ? (
          <Image
            src={conversation.listing.cover_image}
            alt=""
            fill
            sizes="56px"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-lichen">
            <ImageOff className="size-5" aria-hidden="true" />
          </div>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <p className="flex items-baseline justify-between gap-2">
          <span className={cn("truncate", isUnread && "font-semibold")}>
            @{counterpart.username}
          </span>
          <time
            dateTime={lastMessage.created_at}
            suppressHydrationWarning
            className="shrink-0 text-xs text-muted-foreground"
          >
            {formatRelativeTime(lastMessage.created_at)}
          </time>
        </p>
        <p className="truncate text-xs text-muted-foreground">
          {conversation.listing.title}
        </p>
        <p
          className={cn(
            "truncate text-sm",
            isUnread ? "text-foreground" : "text-muted-foreground",
          )}
        >
          {lastMessage.is_mine ? `You: ${lastMessage.body}` : lastMessage.body}
        </p>
      </div>
      {isUnread && (
        <span className="flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-semibold text-primary-foreground tabular-nums">
          {unreadCount}
          <span className="sr-only"> unread</span>
        </span>
      )}
    </Link>
  );
}

export function Inbox() {
  const { data: profile } = useMyProfile();
  const {
    data,
    isError,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useConversations();
  const conversations = data?.pages.flatMap((page) => page.results);

  return (
    <section className="mx-auto flex w-full max-w-2xl flex-col gap-5 px-4 py-8">
      <PageHeader title="Chats" />
      {isError && !conversations && (
        <div className="flex flex-col items-start gap-3">
          <FormAlert message="Your chats didn't load." />
          <Button variant="glass" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      )}
      {!conversations && !isError && (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-20 rounded-card" />
          <Skeleton className="h-20 rounded-card" />
        </div>
      )}
      {conversations?.length === 0 && (
        <div className="flex flex-col items-start gap-3 rounded-card bg-card p-6">
          <MessagesSquare className="size-8 text-sprout" aria-hidden="true" />
          <p className="text-muted-foreground">
            No chats yet. Message a seller from any listing to ask a question.
          </p>
          <Link href="/search" className={buttonVariants()}>
            Browse listings
          </Link>
        </div>
      )}
      {conversations && conversations.length > 0 && (
        <ul className="flex flex-col gap-2">
          {conversations.map((conversation) => (
            <li key={conversation.id}>
              <ConversationRow
                conversation={conversation}
                myUsername={profile?.username}
              />
            </li>
          ))}
        </ul>
      )}
      {isFetchNextPageError && <FormAlert message="More chats didn't load." />}
      {hasNextPage && (
        <Button
          variant="glass"
          className="self-center"
          disabled={isFetchingNextPage}
          onClick={() => void fetchNextPage()}
        >
          {isFetchingNextPage ? "Loading more…" : "Show more"}
        </Button>
      )}
    </section>
  );
}
