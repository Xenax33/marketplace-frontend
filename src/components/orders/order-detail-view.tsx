"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { Banknote, CreditCard, PackageX } from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { OrderActions } from "@/components/orders/order-actions";
import { OrderStatusLabel } from "@/components/orders/order-status-label";
import { OrderTimeline } from "@/components/orders/order-timeline";
import { UserAvatar } from "@/components/profile/user-avatar";
import { OrderReview } from "@/components/reviews/order-review";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api/api-error";
import { countryName } from "@/lib/countries";
import { formatPrice } from "@/lib/format";
import type { OrderRole } from "@/lib/order-status";
import { paymentStatusLabels } from "@/lib/order-status";
import { useOrder } from "@/lib/queries/orders";

const backLinks = {
  buyer: { href: "/orders", label: "Back to my orders" },
  seller: { href: "/sales", label: "Back to sales" },
} as const;

function DetailSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3 rounded-card bg-card p-4">
      <h2 className="text-lg font-bold">{title}</h2>
      {children}
    </section>
  );
}

export function OrderDetailSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <Skeleton className="h-10 w-1/2" />
      <Skeleton className="h-32 rounded-card" />
      <Skeleton className="h-40 rounded-card" />
    </div>
  );
}

export function OrderDetailView({
  role,
  orderId,
}: {
  role: OrderRole;
  orderId: number;
}) {
  const { data: order, error, refetch } = useOrder(role, orderId);
  const back = backLinks[role];

  if (error instanceof ApiError && error.status === 404) {
    return (
      <>
        <PageHeader title="Order" backHref={back.href} backLabel={back.label} />
        <div className="flex flex-col items-start gap-3 rounded-card bg-card p-6">
          <PackageX className="size-8 text-sprout" aria-hidden="true" />
          <p className="text-muted-foreground">
            This order doesn&apos;t exist or isn&apos;t yours.
          </p>
        </div>
      </>
    );
  }

  if (!order && error) {
    return (
      <>
        <PageHeader title="Order" backHref={back.href} backLabel={back.label} />
        <div className="flex flex-col items-start gap-3">
          <FormAlert message="This order didn't load." />
          <Button variant="glass" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      </>
    );
  }

  if (!order) {
    return <OrderDetailSkeleton />;
  }

  const counterpart = role === "buyer" ? order.seller : order.buyer;
  const address = order.shipping_address;
  const { payment } = order;

  return (
    <>
      <PageHeader
        title={`Order ${order.id}`}
        backHref={back.href}
        backLabel={back.label}
      />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <OrderStatusLabel status={order.status} className="text-lg" />
        <Link
          href={`/users/${counterpart.username}`}
          className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <UserAvatar src={counterpart.avatar} name={counterpart.username} />
          {role === "buyer" ? "Sold by" : "Bought by"} @{counterpart.username}
        </Link>
      </div>
      <OrderActions role={role} order={order} />
      <OrderReview role={role} order={order} />
      <DetailSection title="Progress">
        <OrderTimeline history={order.status_history} />
      </DetailSection>
      <DetailSection title="Items">
        <ul className="flex flex-col gap-2">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between gap-3">
              <Link
                href={`/products/${item.product}`}
                className="truncate underline-offset-4 hover:underline"
              >
                {item.quantity} × {item.product_title}
              </Link>
              <span className="shrink-0 tabular-nums">
                {formatPrice(item.subtotal)}
              </span>
            </li>
          ))}
        </ul>
        <p className="flex justify-between border-t pt-3 font-medium">
          <span>Total</span>
          <span className="font-heading text-xl font-extrabold tabular-nums">
            {formatPrice(order.total_amount)}
          </span>
        </p>
      </DetailSection>
      <DetailSection title="Delivery address">
        <address className="flex flex-col text-sm text-muted-foreground not-italic">
          <span className="text-foreground">{address.full_name}</span>
          <span>{address.line1}</span>
          {address.line2 && <span>{address.line2}</span>}
          <span>
            {[address.city, address.state, address.postal_code]
              .filter(Boolean)
              .join(", ")}
          </span>
          <span>{countryName(address.country)}</span>
          <span>{address.phone_number}</span>
        </address>
      </DetailSection>
      <DetailSection title="Payment">
        <p className="flex items-center gap-2 text-sm">
          {payment.method === "card" ? (
            <CreditCard className="size-5 text-sprout" aria-hidden="true" />
          ) : (
            <Banknote className="size-5 text-sprout" aria-hidden="true" />
          )}
          {payment.method === "card"
            ? `Card ending in ${payment.card_last4}`
            : "Cash on delivery"}
          <span className="text-muted-foreground">
            ({paymentStatusLabels[payment.status]})
          </span>
        </p>
      </DetailSection>
    </>
  );
}
