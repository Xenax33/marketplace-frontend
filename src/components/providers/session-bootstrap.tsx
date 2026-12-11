"use client";

import { useEffect } from "react";

import { hasSessionFlag, refreshSession } from "@/lib/session/session-client";
import { sessionStore } from "@/lib/session/session-store";

export function SessionBootstrap() {
  useEffect(() => {
    if (hasSessionFlag()) {
      void refreshSession();
    } else {
      sessionStore.setAnonymous();
    }
  }, []);

  return null;
}
