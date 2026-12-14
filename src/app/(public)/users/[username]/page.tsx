import { Suspense } from "react";

import {
  SellerProfile,
  SellerProfileSkeleton,
} from "@/components/profile/seller-profile";

async function SellerProfileForParams({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;

  return <SellerProfile username={username} />;
}

export default function SellerProfilePage({
  params,
}: PageProps<"/users/[username]">) {
  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8">
      <Suspense fallback={<SellerProfileSkeleton />}>
        <SellerProfileForParams params={params} />
      </Suspense>
    </section>
  );
}
