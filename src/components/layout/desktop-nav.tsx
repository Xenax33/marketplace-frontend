"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "cn";

import { buttonVariants } from "@/components/ui/button";
import { findActiveNavHref, primaryNavItems } from "@/lib/navigation";

export function DesktopNavView({ activeHref }: { activeHref: string | null }) {
  return (
    <nav aria-label="Primary" className="hidden md:block">
      <ul className="flex items-center gap-1">
        {primaryNavItems.map(({ href, label, icon: Icon, isPrimaryAction }) => {
          const isActive = href === activeHref;

          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  buttonVariants({
                    variant: isPrimaryAction ? "default" : "ghost",
                  }),
                  isActive && !isPrimaryAction && "bg-white/8 text-sprout",
                )}
              >
                <Icon aria-hidden="true" />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function DesktopNav() {
  const pathname = usePathname();

  return <DesktopNavView activeHref={findActiveNavHref(pathname)} />;
}
