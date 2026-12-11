"use client";

import type { ReactNode } from "react";

import { Drawer } from "@base-ui/react/drawer";
import { X } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";

type SheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
};

export function Sheet({
  open,
  onOpenChange,
  title,
  description,
  children,
}: SheetProps) {
  return (
    <Drawer.Root open={open} onOpenChange={(isOpen) => onOpenChange(isOpen)}>
      <Drawer.Portal>
        <Drawer.Backdrop className="fixed inset-0 z-50 min-h-dvh bg-black/60 opacity-[calc(1-var(--drawer-swipe-progress))] backdrop-blur-sm transition-opacity duration-450 ease-[cubic-bezier(0.32,0.72,0,1)] data-ending-style:opacity-0 data-starting-style:opacity-0 data-swiping:duration-0" />
        <Drawer.Viewport className="fixed inset-0 z-50 flex items-end justify-center">
          <Drawer.Popup className="-mb-12 max-h-[calc(85dvh+3rem)] w-full max-w-lg [transform:translateY(var(--drawer-swipe-movement-y))] overflow-y-auto overscroll-contain rounded-t-sheet glass px-5 pt-3 pb-[calc(1.5rem+env(safe-area-inset-bottom)+3rem)] transition-transform duration-450 ease-[cubic-bezier(0.32,0.72,0,1)] will-change-transform outline-none data-ending-style:[transform:translateY(calc(100%-3rem+2px))] data-ending-style:duration-[calc(var(--drawer-swipe-strength)*400ms)] data-starting-style:[transform:translateY(calc(100%-3rem+2px))] data-swiping:select-none">
            <div
              aria-hidden="true"
              className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-white/25"
            />
            <Drawer.Content className="flex flex-col gap-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <Drawer.Title className="font-heading text-2xl font-bold tracking-tight">
                    {title}
                  </Drawer.Title>
                  {description && (
                    <Drawer.Description className="text-sm text-muted-foreground">
                      {description}
                    </Drawer.Description>
                  )}
                </div>
                <Drawer.Close
                  aria-label="Close"
                  className={buttonVariants({ variant: "ghost", size: "icon" })}
                >
                  <X aria-hidden="true" />
                </Drawer.Close>
              </div>
              {children}
            </Drawer.Content>
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
