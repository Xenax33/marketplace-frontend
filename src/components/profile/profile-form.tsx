"use client";

import { useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { TextAreaField } from "@/components/ui/text-area-field";
import { TextField } from "@/components/ui/text-field";
import { applyMutationError } from "@/lib/forms/apply-api-errors";
import { dirtyValues } from "@/lib/forms/dirty-values";
import { optionalPhoneNumberSchema } from "@/lib/phone";
import type { Me } from "@/lib/queries/profile";
import { useUpdateProfile } from "@/lib/queries/profile";
import { usernameHint, usernameMaxLength } from "@/lib/username";

const profileFormSchema = z.object({
  username: z.string().trim().min(1, "Choose a username."),
  first_name: z.string().trim(),
  last_name: z.string().trim(),
  phone_number: optionalPhoneNumberSchema,
  bio: z.string().trim(),
});

type ProfileFormInput = z.input<typeof profileFormSchema>;
type ProfileFormValues = z.output<typeof profileFormSchema>;

const profileFields = Object.keys(
  profileFormSchema.shape,
) as (keyof ProfileFormValues)[];

function toFormValues(profile: Me): ProfileFormInput {
  return {
    username: profile.username,
    first_name: profile.first_name ?? "",
    last_name: profile.last_name ?? "",
    phone_number: profile.phone_number ?? "",
    bio: profile.bio ?? "",
  };
}

export function ProfileForm({ profile }: { profile: Me }) {
  const updateProfile = useUpdateProfile();
  const [savedMessage, setSavedMessage] = useState<string>();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty, isSubmitting, dirtyFields },
  } = useForm<ProfileFormInput, unknown, ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: toFormValues(profile),
  });

  async function saveChanges(values: ProfileFormValues) {
    setSavedMessage(undefined);

    try {
      const saved = await updateProfile.mutateAsync(
        dirtyValues(values, dirtyFields),
      );
      reset(toFormValues(saved));
      setSavedMessage("Profile saved.");
    } catch (error) {
      applyMutationError(setError, error, profileFields);
    }
  }

  return (
    <form
      noValidate
      onSubmit={(event) => void handleSubmit(saveChanges)(event)}
      className="flex flex-col gap-4"
    >
      <TextField
        label="Username"
        autoComplete="username"
        autoCapitalize="none"
        hint={usernameHint}
        maxLength={usernameMaxLength}
        error={errors.username?.message}
        {...register("username")}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="First name"
          autoComplete="given-name"
          error={errors.first_name?.message}
          {...register("first_name")}
        />
        <TextField
          label="Last name"
          autoComplete="family-name"
          error={errors.last_name?.message}
          {...register("last_name")}
        />
      </div>
      <TextField
        label="Email"
        type="email"
        value={profile.email}
        readOnly
        className="text-muted-foreground"
      />
      <TextField
        label="Phone number (optional)"
        type="tel"
        autoComplete="tel"
        placeholder="0300 1234567"
        error={errors.phone_number?.message}
        {...register("phone_number")}
      />
      <TextAreaField
        label="Bio"
        rows={4}
        placeholder="Tell buyers a little about yourself."
        error={errors.bio?.message}
        {...register("bio")}
      />
      <FormAlert message={errors.root?.serverError?.message} />
      <div className="flex items-center gap-3">
        <Button type="submit" size="lg" disabled={!isDirty || isSubmitting}>
          {isSubmitting ? "Saving…" : "Save changes"}
        </Button>
        {savedMessage && !isDirty && (
          <p
            role="status"
            className="inline-flex items-center gap-1.5 text-sm text-sprout"
          >
            <Check className="size-4" aria-hidden="true" />
            {savedMessage}
          </p>
        )}
      </div>
    </form>
  );
}
