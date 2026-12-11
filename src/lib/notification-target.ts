import type { LucideIcon } from "lucide-react";
import { CircleX, MessageCircle, ShoppingBag, Star, Truck } from "lucide-react";

import type {
  Notification,
  NotificationType,
} from "@/lib/queries/notifications";

export const notificationIcons: Record<NotificationType, LucideIcon> = {
  new_order: ShoppingBag,
  order_status_changed: Truck,
  order_cancelled_by_buyer: CircleX,
  new_message: MessageCircle,
  new_review: Star,
};

export function notificationHref({
  notification_type,
  order,
  conversation,
}: Notification) {
  switch (notification_type) {
    case "new_order":
    case "order_cancelled_by_buyer":
    case "new_review":
      return order ? `/sales/${order}` : null;
    case "order_status_changed":
      return order ? `/orders/${order}` : null;
    case "new_message":
      return conversation ? `/chats/${conversation}` : null;
  }
}
