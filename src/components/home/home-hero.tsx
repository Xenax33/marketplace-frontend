import Link from "next/link";

import { Plus, Search } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";

export function HomeHero() {
  return (
    <div className="flex flex-col gap-5 py-6 md:py-12">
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
    </div>
  );
}
