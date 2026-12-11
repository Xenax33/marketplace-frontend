import type { Metadata } from "next";
import { Suspense } from "react";

import {
  EditListing,
  EditListingSkeleton,
} from "@/components/sell/edit-listing";

export const metadata: Metadata = { title: "Edit listing" };

async function EditListingForParams({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <EditListing listingId={Number(id)} />;
}

export default function EditListingPage({
  params,
}: PageProps<"/my-listings/[id]/edit">) {
  return (
    <section className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-8">
      <Suspense fallback={<EditListingSkeleton />}>
        <EditListingForParams params={params} />
      </Suspense>
    </section>
  );
}
