import type { Metadata } from "next";

import { SellForm } from "@/components/sell/sell-form";

export const metadata: Metadata = { title: "Sell an item" };

export default function SellPage() {
  return (
    <section className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-8">
      <h1 className="text-3xl font-bold tracking-tight">Sell an item</h1>
      <SellForm />
    </section>
  );
}
