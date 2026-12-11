"use client";

import Link from "next/link";

import { Bell } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { CountBadge } from "@/components/ui/count-badge";
import { useUnreadNotificationCount } from "@/lib/queries/notifications";

export function NotificationsLink() {
  const { data } = useUnreadNotificationCount();
  const unreadCount = data?.unread_count ?? 0;

  return (
    <Link
      href="/notifications"
      aria-label={
        unreadCount ? `Notifications, ${unreadCount} unread` : "Notifications"
      }
      className={buttonVariants({
        variant: "ghost",
        size: "icon",
        className: "relative",
      })}
    >
      <Bell aria-hidden="true" />
      <CountBadge count={unreadCount} />
    </Link>
  );
}
