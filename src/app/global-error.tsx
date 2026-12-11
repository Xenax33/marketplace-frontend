"use client";

import { Button } from "@/components/ui/button";

import "@/app/globals.css";

export default function GlobalError({ retry }: { retry: () => void }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <title>Something went wrong | Grove</title>
        <div aria-hidden="true" className="mesh-backdrop" />
        <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-start justify-center gap-4 px-4 py-16">
          <h1 className="text-3xl font-bold tracking-tight">
            Grove didn&apos;t load
          </h1>
          <p className="text-muted-foreground">
            Check your connection and try again.
          </p>
          <Button onClick={retry}>Try again</Button>
        </main>
      </body>
    </html>
  );
}
