"use client";

import Link from "next/link";

import type { LucideIcon } from "lucide-react";
import {
  ChevronRight,
  MapPin,
  Package,
  ReceiptText,
  Store,
  UserPen,
} from "lucide-react";

import { LogOutButton } from "@/components/auth/log-out-button";
import { DeleteAccountButton } from "@/components/profile/delete-account-button";
import { UserAvatar } from "@/components/profile/user-avatar";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { Skeleton } from "@/components/ui/skeleton";
import { displayName } from "@/lib/display-name";
import { useMyProfile } from "@/lib/queries/profile";

type MenuItem = { href: string; label: string; icon: LucideIcon };

const menuItems: MenuItem[] = [
  { href: "/account/profile", label: "Edit profile", icon: UserPen },
  { href: "/account/addresses", label: "Addresses", icon: MapPin },
  { href: "/orders", label: "My orders", icon: Package },
  { href: "/my-listings", label: "My listings", icon: Store },
  { href: "/sales", label: "Sales", icon: ReceiptText },
];

function ProfileSummary() {
  const { data: profile, isError, refetch } = useMyProfile();

  if (!profile && isError) {
    return (
      <div className="flex flex-col items-start gap-3">
        <FormAlert message="Your profile didn't load." />
        <Button variant="glass" onClick={() => void refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex items-center gap-4">
        <Skeleton className="size-12 rounded-full" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-24" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-4">
      <UserAvatar src={profile.avatar} name={displayName(profile)} />
      <div className="flex min-w-0 flex-col">
        <p className="truncate font-heading text-xl font-bold">
          {displayName(profile)}
        </p>
        <p className="truncate text-sm text-muted-foreground">
          @{profile.username}
        </p>
      </div>
    </div>
  );
}

export function AccountOverview() {
  return (
    <section className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-8">
      <h1 className="text-3xl font-bold tracking-tight">Account</h1>
      <ProfileSummary />
      <nav aria-label="Account">
        <ul className="flex flex-col overflow-hidden rounded-card bg-card">
          {menuItems.map(({ href, label, icon: Icon }) => (
            <li key={href} className="border-b last:border-b-0">
              <Link
                href={href}
                className="flex min-h-14 items-center gap-3 px-4 transition-colors hover:bg-white/5"
              >
                <Icon className="size-5 text-sprout" aria-hidden="true" />
                <span className="flex-1 font-medium">{label}</span>
                <ChevronRight
                  className="size-5 text-muted-foreground"
                  aria-hidden="true"
                />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="flex flex-wrap gap-3">
        <LogOutButton />
        <DeleteAccountButton />
      </div>
    </section>
  );
}
