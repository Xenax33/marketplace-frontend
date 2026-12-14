"use client";

import type { ChangeEvent } from "react";
import { useState } from "react";

import { Camera, Trash2 } from "lucide-react";
import { z } from "zod";

import { UserAvatar } from "@/components/profile/user-avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { ApiError } from "@/lib/api/api-error";
import { displayName } from "@/lib/display-name";
import { genericErrorMessage } from "@/lib/forms/apply-api-errors";
import type { MyProfile } from "@/lib/queries/profile";
import { useRemoveAvatar, useUploadAvatar } from "@/lib/queries/profile";

const acceptedTypes = ["image/jpeg", "image/png", "image/webp"];
const maxAvatarBytes = 5 * 1024 * 1024;

const avatarErrorSchema = z.object({ avatar: z.array(z.string()) });

function avatarErrorMessage(error: unknown) {
  const parsed = avatarErrorSchema.safeParse(
    error instanceof ApiError ? error.body : null,
  );

  return parsed.success ? parsed.data.avatar.join(" ") : genericErrorMessage;
}

function validateAvatar(file: File) {
  if (!acceptedTypes.includes(file.type)) {
    return "Upload a JPEG, PNG or WebP image.";
  }

  if (file.size > maxAvatarBytes) {
    return "Image must be 5 MB or smaller.";
  }

  return null;
}

export function AvatarEditor({ profile }: { profile: MyProfile }) {
  const uploadAvatar = useUploadAvatar();
  const removeAvatar = useRemoveAvatar();
  const [errorMessage, setErrorMessage] = useState<string>();
  const isBusy = uploadAvatar.isPending || removeAvatar.isPending;

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) {
      return;
    }

    const validationError = validateAvatar(file);
    setErrorMessage(validationError ?? undefined);

    if (validationError) {
      return;
    }

    try {
      await uploadAvatar.mutateAsync(file);
    } catch (error) {
      setErrorMessage(avatarErrorMessage(error));
    }
  }

  async function handleRemove() {
    setErrorMessage(undefined);

    try {
      await removeAvatar.mutateAsync();
    } catch (error) {
      setErrorMessage(avatarErrorMessage(error));
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-4">
        <UserAvatar
          src={profile.avatar}
          name={displayName(profile)}
          size="lg"
        />
        <div className="flex flex-wrap gap-2">
          <input
            id="avatar-file"
            type="file"
            accept={acceptedTypes.join(",")}
            className="peer sr-only"
            disabled={isBusy}
            onChange={(event) => void handleFileChange(event)}
          />
          <label
            htmlFor="avatar-file"
            className={buttonVariants({
              variant: "glass",
              className:
                "cursor-pointer peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50 peer-disabled:pointer-events-none peer-disabled:opacity-50",
            })}
          >
            <Camera aria-hidden="true" />
            {uploadAvatar.isPending ? "Uploading…" : "Change photo"}
          </label>
          {profile.avatar && (
            <Button
              variant="ghost"
              disabled={isBusy}
              onClick={() => void handleRemove()}
            >
              <Trash2 aria-hidden="true" />
              {removeAvatar.isPending ? "Removing…" : "Remove photo"}
            </Button>
          )}
        </div>
      </div>
      <FormAlert message={errorMessage} />
    </div>
  );
}
