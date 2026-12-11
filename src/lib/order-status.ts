import type { LucideIcon } from "lucide-react";
import { CircleCheck, CircleX, Clock, PackageCheck, Truck } from "lucide-react";

import type { components } from "@/lib/api/schema";

export type OrderStatus = components["schemas"]["OrderStatusEnum"];
export type PaymentStatus = components["schemas"]["PaymentStatusEnum"];
export type OrderRole = "buyer" | "seller";

export const orderStatusDisplay: Record<
  OrderStatus,
  { label: string; icon: LucideIcon; className: string }
> = {
  pending: { label: "Pending", icon: Clock, className: "text-lichen" },
  confirmed: {
    label: "Confirmed",
    icon: CircleCheck,
    className: "text-sprout",
  },
  dispatched: { label: "Dispatched", icon: Truck, className: "text-sprout" },
  delivered: {
    label: "Delivered",
    icon: PackageCheck,
    className: "text-sprout",
  },
  cancelled: { label: "Cancelled", icon: CircleX, className: "text-ember" },
};

export const paymentStatusLabels: Record<PaymentStatus, string> = {
  pending: "Not paid yet",
  paid: "Paid",
  refunded: "Refunded",
  cancelled: "Cancelled",
};

const allowedChanges: Record<
  OrderRole,
  Partial<Record<OrderStatus, OrderStatus[]>>
> = {
  seller: {
    pending: ["confirmed", "cancelled"],
    confirmed: ["dispatched", "cancelled"],
    dispatched: ["delivered"],
  },
  buyer: {
    pending: ["cancelled"],
  },
};

export function nextStatuses(role: OrderRole, status: OrderStatus) {
  return allowedChanges[role][status] ?? [];
}

export const statusActionLabels: Record<OrderStatus, string> = {
  pending: "Mark as pending",
  confirmed: "Confirm order",
  dispatched: "Mark as dispatched",
  delivered: "Mark as delivered",
  cancelled: "Cancel order",
};

export const timelineLabels: Record<OrderStatus, string> = {
  pending: "Order placed",
  confirmed: "Confirmed by the seller",
  dispatched: "Dispatched",
  delivered: "Delivered",
  cancelled: "Cancelled",
};
