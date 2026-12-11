"use client";

import { PageHeader } from "@/components/layout/page-header";
import { AvatarEditor } from "@/components/profile/avatar-editor";
import { ProfileForm } from "@/components/profile/profile-form";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { Skeleton } from "@/components/ui/skeleton";
import { useMyProfile } from "@/lib/queries/profile";

function ProfileEditorSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <Skeleton className="size-24 rounded-full" />
      <Skeleton className="h-12" />
      <Skeleton className="h-12" />
      <Skeleton className="h-28" />
    </div>
  );
}

export function ProfileEditor() {
  const { data: profile, isError, refetch } = useMyProfile();

  return (
    <section className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-8">
      <PageHeader
        title="Edit profile"
        backHref="/account"
        backLabel="Back to account"
      />
      {profile && (
        <>
          <AvatarEditor profile={profile} />
          <ProfileForm profile={profile} />
        </>
      )}
      {!profile && isError && (
        <div className="flex flex-col items-start gap-3">
          <FormAlert message="Your profile didn't load." />
          <Button variant="glass" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      )}
      {!profile && !isError && <ProfileEditorSkeleton />}
    </section>
  );
}
