import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import { Suspense } from "react";

import { AppHeader } from "@/components/layout/app-header";
import { TabBar, TabBarView } from "@/components/layout/tab-bar";
import { MotionProvider } from "@/components/providers/motion-provider";
import { QueryProvider } from "@/components/providers/query-provider";
import { SessionBootstrap } from "@/components/providers/session-bootstrap";

import "@/app/globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
});

export const metadata: Metadata = {
  title: {
    default: "Grove",
    template: "%s | Grove",
  },
  description: "Buy and sell anything near you.",
};

export const viewport: Viewport = {
  themeColor: "#0d2219",
  colorScheme: "dark",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${bricolage.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <div aria-hidden="true" className="mesh-backdrop" />
        <SessionBootstrap />
        <QueryProvider>
          <MotionProvider>
            <AppHeader />
            <main className="flex flex-1 flex-col pb-32 md:pb-10">
              {children}
            </main>
            <Suspense fallback={<TabBarView activeHref={null} />}>
              <TabBar />
            </Suspense>
          </MotionProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
