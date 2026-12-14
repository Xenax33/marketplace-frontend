"use client";

import { useEffect, useState } from "react";

import { Download, Share } from "lucide-react";
import { m } from "motion/react";

import { Button } from "@/components/ui/button";
import { springs } from "@/lib/motion/springs";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

type InstallOffer =
  | { platform: "chromium"; event: BeforeInstallPromptEvent }
  | { platform: "ios" };

const visitsKey = "grove.visits";
const dismissedKey = "grove.install-dismissed";
const minimumVisits = 2;

function isInstalled() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    ("standalone" in navigator && navigator.standalone === true)
  );
}

function isIosSafari() {
  const { userAgent } = navigator;

  return (
    /iPad|iPhone|iPod/.test(userAgent) && !/CriOS|FxiOS|EdgiOS/.test(userAgent)
  );
}

function countVisit() {
  const visits = Number(localStorage.getItem(visitsKey) ?? "0") + 1;
  localStorage.setItem(visitsKey, String(visits));
  return visits;
}

export function InstallPrompt() {
  const [offer, setOffer] = useState<InstallOffer | null>(null);

  useEffect(() => {
    const visits = countVisit();

    if (
      isInstalled() ||
      localStorage.getItem(dismissedKey) ||
      visits < minimumVisits
    ) {
      return;
    }

    function offerChromiumInstall(event: Event) {
      event.preventDefault();
      setOffer({
        platform: "chromium",
        event: event as BeforeInstallPromptEvent,
      });
    }

    const iosTimer = isIosSafari()
      ? window.setTimeout(() => setOffer({ platform: "ios" }), 0)
      : undefined;
    window.addEventListener("beforeinstallprompt", offerChromiumInstall);

    return () => {
      window.clearTimeout(iosTimer);
      window.removeEventListener("beforeinstallprompt", offerChromiumInstall);
    };
  }, []);

  if (!offer) {
    return null;
  }

  function dismiss() {
    localStorage.setItem(dismissedKey, "1");
    setOffer(null);
  }

  async function install(event: BeforeInstallPromptEvent) {
    await event.prompt();
    await event.userChoice;
    dismiss();
  }

  return (
    <m.aside
      aria-label="Install Grove"
      initial={{ y: -16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={springs.sheet}
      className="fixed inset-x-4 top-[calc(env(safe-area-inset-top)+4.75rem)] z-40 mx-auto flex max-w-lg items-center gap-3 rounded-sheet glass p-3 md:top-auto md:bottom-6"
    >
      {offer.platform === "chromium" ? (
        <>
          <Download
            className="size-6 shrink-0 text-sprout"
            aria-hidden="true"
          />
          <p className="flex-1 text-sm">
            Install Grove for quicker access and a full-screen app.
          </p>
          <Button variant="ghost" onClick={dismiss}>
            Not now
          </Button>
          <Button onClick={() => void install(offer.event)}>Install</Button>
        </>
      ) : (
        <>
          <Share className="size-6 shrink-0 text-sprout" aria-hidden="true" />
          <p className="flex-1 text-sm">
            Install Grove: tap Share, then Add to Home Screen.
          </p>
          <Button variant="ghost" onClick={dismiss}>
            Got it
          </Button>
        </>
      )}
    </m.aside>
  );
}
