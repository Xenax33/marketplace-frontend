"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { useQueryClient } from "@tanstack/react-query";
import { LogOut } from "lucide-react";

import { Button } from "@/components/ui/button";
import { logOut } from "@/lib/session/session-client";

export function LogOutButton() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogOut() {
    setIsLoggingOut(true);
    await logOut();
    queryClient.clear();
    router.replace("/");
  }

  return (
    <Button
      variant="glass"
      disabled={isLoggingOut}
      onClick={() => void handleLogOut()}
    >
      <LogOut aria-hidden="true" />
      {isLoggingOut ? "Logging out…" : "Log out"}
    </Button>
  );
}
