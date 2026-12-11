import Link from "next/link";
import { Suspense } from "react";

import { Bell, ShoppingBag } from "lucide-react";

import { GroveLogo } from "@/components/brand/grove-logo";
import { DesktopNav, DesktopNavView } from "@/components/layout/desktop-nav";
import { buttonVariants } from "@/components/ui/button";

export function AppHeader() {
  return (
    <header className="sticky top-0 z-40 border-x-0 border-t-0 glass pt-[env(safe-area-inset-top)]">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link href="/" className="flex min-h-11 items-center gap-2">
          <GroveLogo className="size-8" />
          <span className="font-heading text-2xl font-bold tracking-tight">
            Grove
          </span>
        </Link>
        <Suspense fallback={<DesktopNavView activeHref={null} />}>
          <DesktopNav />
        </Suspense>
        <div className="flex items-center gap-1">
          <Link
            href="/notifications"
            aria-label="Notifications"
            className={buttonVariants({ variant: "ghost", size: "icon" })}
          >
            <Bell aria-hidden="true" />
          </Link>
          <Link
            href="/cart"
            aria-label="Cart"
            className={buttonVariants({ variant: "ghost", size: "icon" })}
          >
            <ShoppingBag aria-hidden="true" />
          </Link>
        </div>
      </div>
    </header>
  );
}
