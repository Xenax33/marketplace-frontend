"use client";

import Link from "next/link";

import { ChevronRight, Package, ReceiptText } from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { OrderStatusLabel } from "@/components/orders/order-status-label";
import { Button, buttonVariants } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice, formatRelativeTime } from "@/lib/format";
import type { OrderRole } from "@/lib/order-status";
import type { OrderSummary } from "@/lib/queries/orders";
import { useOrders } from "@/lib/queries/orders";

const roleCopy = {
  buyer: {
    title: "My orders",
    basePath: "/orders",
    empty: "You haven't ordered anything yet.",
    emptyAction: { href: "/search", label: "Browse listings" },
    icon: Package,
  },
  seller: {
    title: "Sales",
    basePath: "/sales",
    empty: "No sales yet. Orders for your listings appear here.",
    emptyAction: { href: "/sell", label: "Sell an item" },
    icon: ReceiptText,
  },
} as const;

function itemSummary(order: OrderSummary) {
  const [first, ...rest] = order.items;

  if (!first) {
    return "";
  }

  const firstItem =
    first.quantity > 1
      ? `${first.listing_title} × ${first.quantity}`
      : first.listing_title;

  return rest.length > 0 ? `${firstItem} and ${rest.length} more` : firstItem;
}

export function OrderList({ role }: { role: OrderRole }) {
  const copy = roleCopy[role];
  const {
    data,
    isError,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useOrders(role);
  const orders = data?.pages.flatMap((page) => page.results);

  return (
    <section className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-8">
      <PageHeader title={copy.title} />
      {isError && !orders && (
        <div className="flex flex-col items-start gap-3">
          <FormAlert message="Orders didn't load." />
          <Button variant="glass" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      )}
      {!orders && !isError && (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-24 rounded-card" />
          <Skeleton className="h-24 rounded-card" />
        </div>
      )}
      {orders?.length === 0 && (
        <div className="flex flex-col items-start gap-3 rounded-card bg-card p-6">
          <copy.icon className="size-8 text-sprout" aria-hidden="true" />
          <p className="text-muted-foreground">{copy.empty}</p>
          <Link href={copy.emptyAction.href} className={buttonVariants()}>
            {copy.emptyAction.label}
          </Link>
        </div>
      )}
      {orders && orders.length > 0 && (
        <ul className="flex flex-col gap-3">
          {orders.map((order) => {
            const counterpart = role === "buyer" ? order.seller : order.buyer;

            return (
              <li key={order.id}>
                <Link
                  href={`${copy.basePath}/${order.id}`}
                  className="flex items-center gap-3 rounded-card bg-card p-4 transition-colors hover:bg-white/5"
                >
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="font-medium">Order {order.id}</span>
                      <OrderStatusLabel
                        status={order.status}
                        className="text-sm"
                      />
                    </p>
                    <p className="truncate text-sm">{itemSummary(order)}</p>
                    <p className="text-sm text-muted-foreground">
                      {role === "buyer" ? "From" : "To"} @{counterpart.username}
                      ,{" "}
                      <time
                        dateTime={order.created_at}
                        suppressHydrationWarning
                      >
                        {formatRelativeTime(order.created_at)}
                      </time>
                    </p>
                  </div>
                  <span className="font-heading font-bold tabular-nums">
                    {formatPrice(order.total_amount)}
                  </span>
                  <ChevronRight
                    className="size-5 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
      {isFetchNextPageError && <FormAlert message="More orders didn't load." />}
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
