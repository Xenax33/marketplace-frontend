import Link from "next/link";

import { Plus, Search } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";

export default function HomePage() {
  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-12 md:py-20">
      <h1 className="text-5xl font-extrabold tracking-tight text-balance md:text-7xl">
        Grove
      </h1>
      <p className="max-w-md text-lg text-muted-foreground">
        Buy and sell anything near you.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link href="/search" className={buttonVariants({ size: "lg" })}>
          <Search aria-hidden="true" />
          Browse listings
        </Link>
        <Link
          href="/sell"
          className={buttonVariants({ variant: "glass", size: "lg" })}
        >
          <Plus aria-hidden="true" />
          Sell an item
        </Link>
      </div>
    </section>
  );
}
