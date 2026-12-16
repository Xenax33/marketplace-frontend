import type { Metadata } from "next";

import { MyAddress } from "@/components/addresses/my-address";

export const metadata: Metadata = { title: "Address" };

export default function AddressPage() {
  return <MyAddress />;
}
