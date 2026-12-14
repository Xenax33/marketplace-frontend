"use client";

import Link from "next/link";

import { Check, ChevronRight } from "lucide-react";
import { m } from "motion/react";

import { buttonVariants } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import { springs } from "@/lib/motion/springs";
import type { PlacedOrder } from "@/lib/queries/checkout";

export function OrderPlaced({ orders }: { orders: PlacedOrder[] }) {
  return (
    <div className="flex flex-col items-center gap-6 py-6 text-center">
      <div className="relative flex size-24 items-center justify-center">
        <m.span
          aria-hidden="true"
          className="absolute inset-0 rounded-full border-2 border-sprout"
          initial={{ scale: 0.6, opacity: 0.8 }}
          animate={{ scale: 1.6, opacity: 0 }}
          transition={{ duration: 0.8, ease: "easeOut", delay: 0.15 }}
        />
        <m.span
          className="flex size-24 items-center justify-center rounded-full bg-primary text-primary-foreground"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={springs.pop}
        >
          <Check className="size-12" strokeWidth={3} aria-hidden="true" />
        </m.span>
      </div>
      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-bold tracking-tight">
          {orders.length === 1
            ? "Order placed"
            : `${orders.length} orders placed`}
        </h2>
        <p className="text-muted-foreground">
          {orders.length === 1
            ? "The seller has your order."
            : "Each seller has their part of your order."}
        </p>
      </div>
      <ul className="flex w-full flex-col overflow-hidden rounded-card bg-card text-left">
        {orders.map((order) => (
          <li key={order.id} className="border-b last:border-b-0">
            <Link
              href={`/orders/${order.id}`}
              className="flex min-h-14 items-center gap-3 px-4 transition-colors hover:bg-white/5"
            >
              <span className="flex-1">
                Order {order.id} from @{order.seller.username}
              </span>
              <span className="font-medium tabular-nums">
                {formatPrice(order.total_amount)}
              </span>
              <ChevronRight
                className="size-5 text-muted-foreground"
                aria-hidden="true"
              />
            </Link>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/orders" className={buttonVariants({ size: "lg" })}>
          View my orders
        </Link>
        <Link
          href="/"
          className={buttonVariants({ variant: "glass", size: "lg" })}
        >
          Keep shopping
        </Link>
      </div>
    </div>
  );
}
