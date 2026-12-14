import type { Metadata } from "next";

import { AddressBook } from "@/components/addresses/address-book";

export const metadata: Metadata = { title: "Addresses" };

export default function AddressesPage() {
  return <AddressBook />;
}
