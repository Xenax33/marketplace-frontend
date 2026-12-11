import type { Metadata } from "next";

import { OrderList } from "@/components/orders/order-list";

export const metadata: Metadata = { title: "Sales" };

export default function SalesPage() {
  return <OrderList role="seller" />;
}
