import type { Metadata } from "next";
import { Suspense } from "react";

import {
  OrderDetailSkeleton,
  OrderDetailView,
} from "@/components/orders/order-detail-view";

export const metadata: Metadata = { title: "Order" };

export default function OrderPage({ params }: PageProps<"/orders/[id]">) {
  return (
    <section className="mx-auto flex w-full max-w-2xl flex-col gap-5 px-4 py-8">
      <Suspense fallback={<OrderDetailSkeleton />}>
        <OrderDetailView role="buyer" params={params} />
      </Suspense>
    </section>
  );
}
