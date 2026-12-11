import type { LucideIcon } from "lucide-react";
import { House, MessageCircle, Plus, Search, User } from "lucide-react";

export type PrimaryNavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  isPrimaryAction?: boolean;
};

export const primaryNavItems: PrimaryNavItem[] = [
  { href: "/", label: "Home", icon: House },
  { href: "/search", label: "Search", icon: Search },
  { href: "/sell", label: "Sell", icon: Plus, isPrimaryAction: true },
  { href: "/chats", label: "Chats", icon: MessageCircle },
  { href: "/account", label: "Account", icon: User },
];

export function findActiveNavHref(pathname: string): string | null {
  const activeItem = primaryNavItems.find(({ href }) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`),
  );

  return activeItem?.href ?? null;
}
