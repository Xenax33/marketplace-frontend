import type { Metadata } from "next";

import { LogOutButton } from "@/components/auth/log-out-button";

export const metadata: Metadata = { title: "Account" };

export default function AccountPage() {
  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col items-start gap-4 px-4 py-10">
      <h1 className="text-3xl font-bold tracking-tight">Account</h1>
      <p className="text-muted-foreground">
        Profile and addresses arrive in the next update.
      </p>
      <LogOutButton />
    </section>
  );
}
