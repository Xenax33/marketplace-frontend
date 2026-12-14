import { Suspense } from "react";

import {
  SellerProfile,
  SellerProfileSkeleton,
} from "@/components/profile/seller-profile";

export default function SellerProfilePage({
  params,
}: PageProps<"/users/[username]">) {
  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8">
      <Suspense fallback={<SellerProfileSkeleton />}>
        <SellerProfile params={params} />
      </Suspense>
    </section>
  );
}
