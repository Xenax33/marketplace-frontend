import Link from "next/link";
import type { ReactNode } from "react";

import { ChevronLeft } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";

type PageHeaderProps = {
  title: string;
  backHref?: string;
  backLabel?: string;
  action?: ReactNode;
};

export function PageHeader({
  title,
  backHref,
  backLabel,
  action,
}: PageHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-1">
        {backHref && (
          <Link
            href={backHref}
            aria-label={backLabel}
            className={buttonVariants({ variant: "ghost", size: "icon" })}
          >
            <ChevronLeft aria-hidden="true" />
          </Link>
        )}
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
      </div>
      {action}
    </div>
  );
}
