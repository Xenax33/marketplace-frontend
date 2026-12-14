import { cn } from "cn";

import type { OrderStatus } from "@/lib/order-status";
import { orderStatusDisplay } from "@/lib/order-status";

export function OrderStatusLabel({
  status,
  className,
}: {
  status: OrderStatus;
  className?: string;
}) {
  const {
    label,
    icon: Icon,
    className: colorClassName,
  } = orderStatusDisplay[status];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 font-medium",
        colorClassName,
        className,
      )}
    >
      <Icon className="size-4" aria-hidden="true" />
      {label}
    </span>
  );
}
