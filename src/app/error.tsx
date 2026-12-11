"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col items-start gap-4 px-4 py-16">
      <h1 className="text-3xl font-bold tracking-tight">
        This page didn&apos;t load
      </h1>
      <p className="text-muted-foreground">
        Check your connection and try again.
      </p>
      <Button onClick={retry}>Try again</Button>
    </section>
  );
}
