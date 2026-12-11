"use client";

import { useState } from "react";

import { Star } from "lucide-react";

import { ReviewForm } from "@/components/reviews/review-form";
import { Stars } from "@/components/reviews/stars";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { useResetOnHide } from "@/hooks/use-reset-on-hide";
import { formatRelativeTime } from "@/lib/format";
import type { OrderRole } from "@/lib/order-status";
import type { OrderDetail } from "@/lib/queries/orders";

export function OrderReview({
  role,
  order,
}: {
  role: OrderRole;
  order: OrderDetail;
}) {
  const [isWriting, setIsWriting] = useState(false);
  const canReview =
    role === "buyer" && order.status === "delivered" && !order.review;

  useResetOnHide(() => setIsWriting(false));

  if (order.review) {
    return (
      <section className="flex flex-col gap-2 rounded-card bg-card p-4">
        <h2 className="text-lg font-bold">
          {role === "buyer" ? "Your review" : "Buyer's review"}
        </h2>
        <Stars rating={order.review.rating} />
        <p className="whitespace-pre-line">{order.review.comment}</p>
        <time
          dateTime={order.review.created_at}
          suppressHydrationWarning
          className="text-sm text-muted-foreground"
        >
          {formatRelativeTime(order.review.created_at)}
        </time>
      </section>
    );
  }

  if (!canReview) {
    return null;
  }

  return (
    <>
      <section className="flex flex-col items-start gap-3 rounded-card bg-card p-4">
        <p>
          How was buying from @{order.seller.username}? Your review helps other
          buyers.
        </p>
        <Button onClick={() => setIsWriting(true)}>
          <Star aria-hidden="true" />
          Leave a review
        </Button>
      </section>
      <Sheet
        open={isWriting}
        onOpenChange={setIsWriting}
        title={`Review @${order.seller.username}`}
        description="Reviews can't be edited after posting."
      >
        {isWriting && (
          <ReviewForm orderId={order.id} onSaved={() => setIsWriting(false)} />
        )}
      </Sheet>
    </>
  );
}
