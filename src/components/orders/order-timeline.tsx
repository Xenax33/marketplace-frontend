import { cn } from "cn";

import { orderStatusDisplay, timelineLabels } from "@/lib/order-status";
import type { OrderDetail } from "@/lib/queries/orders";

const timestampFormat = new Intl.DateTimeFormat("en", {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
});

export function OrderTimeline({
  history,
}: {
  history: OrderDetail["status_history"];
}) {
  return (
    <ol className="flex flex-col">
      {history.map((entry, index) => {
        const { icon: Icon, className } = orderStatusDisplay[entry.to_status];
        const isLast = index === history.length - 1;

        return (
          <li
            key={`${entry.to_status}-${entry.created_at}`}
            className="flex gap-3"
          >
            <div className="flex flex-col items-center">
              <span
                className={cn(
                  "flex size-8 items-center justify-center rounded-full bg-white/8",
                  className,
                )}
              >
                <Icon className="size-4" aria-hidden="true" />
              </span>
              {!isLast && (
                <span aria-hidden="true" className="w-px flex-1 bg-border" />
              )}
            </div>
            <div className={cn("flex flex-col pb-5", isLast && "pb-0")}>
              <span className="font-medium">
                {timelineLabels[entry.to_status]}
              </span>
              <span className="text-sm text-muted-foreground">
                <time dateTime={entry.created_at} suppressHydrationWarning>
                  {timestampFormat.format(new Date(entry.created_at))}
                </time>
                {entry.from_status ? `, by @${entry.changed_by}` : ""}
              </span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
