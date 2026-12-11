"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "cn";
import { m } from "motion/react";

import { springs } from "@/lib/motion/springs";
import { findActiveNavHref, primaryNavItems } from "@/lib/navigation";

export function TabBarView({ activeHref }: { activeHref: string | null }) {
  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-4 bottom-[calc(env(safe-area-inset-bottom)+0.75rem)] z-40 rounded-full glass px-2 py-1.5 md:hidden"
    >
      <ul className="flex items-end justify-between">
        {primaryNavItems.map(({ href, label, icon: Icon, isPrimaryAction }) => {
          const isActive = href === activeHref;

          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "relative flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-full py-1 text-[11px] font-medium transition-[color,transform] duration-200 ease-spring motion-safe:active:scale-[0.94]",
                  isActive ? "text-sprout" : "text-lichen hover:text-mist",
                )}
              >
                {isActive && !isPrimaryAction && (
                  <m.span
                    layoutId="tab-indicator"
                    transition={springs.sheet}
                    className="absolute inset-0 rounded-full bg-white/8"
                  />
                )}
                {isPrimaryAction ? (
                  <span className="relative -mt-6 flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_8px_20px_-6px_rgb(21_128_61/0.8)] ring-4 ring-pine">
                    <Icon className="size-6" aria-hidden="true" />
                  </span>
                ) : (
                  <Icon className="relative size-5" aria-hidden="true" />
                )}
                <span className="relative">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function TabBar() {
  const pathname = usePathname();

  return <TabBarView activeHref={findActiveNavHref(pathname)} />;
}
