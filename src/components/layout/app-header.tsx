import Link from "next/link";
import { Suspense } from "react";

import { GroveLogo } from "@/components/brand/grove-logo";
import { CartLink } from "@/components/cart/cart-link";
import { DesktopNav, DesktopNavView } from "@/components/layout/desktop-nav";
import { NotificationsLink } from "@/components/notifications/notifications-link";
import { WishlistLink } from "@/components/wishlist/wishlist-link";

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
          <WishlistLink />
          <NotificationsLink />
          <CartLink />
        </div>
      </div>
    </header>
  );
}
