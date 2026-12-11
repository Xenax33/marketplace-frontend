import type { Metadata } from "next";

import { WifiOff } from "lucide-react";

import { ReloadButton } from "@/components/pwa/reload-button";

export const metadata: Metadata = { title: "Offline" };

export default function OfflinePage() {
  return (
    <section className="mx-auto flex w-full max-w-md flex-col items-center gap-4 px-4 py-16 text-center">
      <WifiOff className="size-12 text-sprout" aria-hidden="true" />
      <h1 className="text-3xl font-bold tracking-tight">You&apos;re offline</h1>
      <p className="text-muted-foreground">
        Grove needs a connection to show listings, your cart and chats. Check
        your connection, then try again.
      </p>
      <ReloadButton />
    </section>
  );
}
