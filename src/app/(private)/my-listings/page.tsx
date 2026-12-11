import type { Metadata } from "next";

import { MyListings } from "@/components/sell/my-listings";

export const metadata: Metadata = { title: "My listings" };

export default function MyListingsPage() {
  return <MyListings />;
}
