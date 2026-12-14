"use client";

import Link from "next/link";
import { useState } from "react";

import { cn } from "cn";
import { BellOff, CheckCheck } from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { Skeleton } from "@/components/ui/skeleton";
import { formatRelativeTime } from "@/lib/format";
import { genericErrorMessage } from "@/lib/forms/apply-api-errors";
import { notificationHref, notificationIcons } from "@/lib/notification-target";
import type { Notification } from "@/lib/queries/notifications";
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
  useUnreadNotificationCount,
} from "@/lib/queries/notifications";

function NotificationRow({
  notification,
  onOpen,
}: {
  notification: Notification;
  onOpen: () => void;
}) {
  const Icon = notificationIcons[notification.notification_type];
  const href = notificationHref(notification);
  const content = (
    <>
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white/8 text-sprout">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className={cn(!notification.is_read && "font-medium")}>
          {notification.message}
        </span>
        <time
          dateTime={notification.created_at}
          suppressHydrationWarning
          className="text-sm text-muted-foreground"
        >
          {formatRelativeTime(notification.created_at)}
        </time>
      </span>
      {!notification.is_read && (
        <span className="flex shrink-0 items-center self-center">
          <span
            aria-hidden="true"
            className="size-2.5 rounded-full bg-sprout"
          />
          <span className="sr-only">Unread</span>
        </span>
      )}
    </>
  );
  const rowClassName = cn(
    "flex gap-3 rounded-card p-4 transition-colors",
    notification.is_read ? "bg-card/60" : "bg-card",
  );

  return href ? (
    <Link
      href={href}
      onClick={onOpen}
      className={cn(rowClassName, "hover:bg-white/5")}
    >
      {content}
    </Link>
  ) : (
    <div className={rowClassName}>{content}</div>
  );
}

export function NotificationsView() {
  const [onlyUnread, setOnlyUnread] = useState(false);
  const {
    data,
    isError,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useNotifications(onlyUnread);
  const { data: unread } = useUnreadNotificationCount();
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();
  const notifications = data?.pages.flatMap((page) => page.results);
  const unreadCount = unread?.unread_count ?? 0;

  return (
    <section className="mx-auto flex w-full max-w-2xl flex-col gap-5 px-4 py-8">
      <PageHeader
        title="Notifications"
        action={
          unreadCount > 0 && (
            <Button
              variant="glass"
              disabled={markAllRead.isPending}
              onClick={() => markAllRead.mutate()}
            >
              <CheckCheck aria-hidden="true" />
              Mark all as read
            </Button>
          )
        }
      />
      <div role="group" aria-label="Show" className="flex gap-2">
        <Button
          variant={onlyUnread ? "glass" : "default"}
          aria-pressed={!onlyUnread}
          onClick={() => setOnlyUnread(false)}
        >
          All
        </Button>
        <Button
          variant={onlyUnread ? "default" : "glass"}
          aria-pressed={onlyUnread}
          onClick={() => setOnlyUnread(true)}
        >
          Unread
        </Button>
      </div>
      {markAllRead.isError && <FormAlert message={genericErrorMessage} />}
      {isError && !notifications && (
        <div className="flex flex-col items-start gap-3">
          <FormAlert message="Notifications didn't load." />
          <Button variant="glass" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      )}
      {!notifications && !isError && (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-20 rounded-card" />
          <Skeleton className="h-20 rounded-card" />
        </div>
      )}
      {notifications?.length === 0 && (
        <div className="flex flex-col items-start gap-3 rounded-card bg-card p-6">
          <BellOff className="size-8 text-sprout" aria-hidden="true" />
          <p className="text-muted-foreground">
            {onlyUnread
              ? "You're all caught up."
              : "No notifications yet. Updates about your orders and chats appear here."}
          </p>
        </div>
      )}
      {notifications && notifications.length > 0 && (
        <ul className="flex flex-col gap-2">
          {notifications.map((notification) => (
            <li key={notification.id}>
              <NotificationRow
                notification={notification}
                onOpen={() => {
                  if (!notification.is_read) {
                    markRead.mutate(notification.id);
                  }
                }}
              />
            </li>
          ))}
        </ul>
      )}
      {isFetchNextPageError && (
        <FormAlert message="More notifications didn't load." />
      )}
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
