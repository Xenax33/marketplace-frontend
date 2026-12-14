"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { StarRatingInput } from "@/components/reviews/star-rating-input";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { TextAreaField } from "@/components/ui/text-area-field";
import { applyMutationError } from "@/lib/forms/apply-api-errors";
import type { NewReview } from "@/lib/queries/reviews";
import { useLeaveReview } from "@/lib/queries/reviews";

const reviewFormSchema = z.object({
  rating: z
    .number()
    .int()
    .min(1, "Choose a rating from 1 to 5 stars.")
    .max(5, "Choose a rating from 1 to 5 stars."),
  comment: z
    .string()
    .trim()
    .min(1, "Tell other buyers how it went.")
    .max(1000, "Keep the review to 1000 characters or fewer."),
});

type ReviewFormValues = z.infer<typeof reviewFormSchema>;

export function ReviewForm({
  orderId,
  onSaved,
}: {
  orderId: number;
  onSaved: () => void;
}) {
  const leaveReview = useLeaveReview(orderId);
  const {
    control,
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewFormSchema),
    defaultValues: { rating: 0, comment: "" },
  });

  async function submit(review: ReviewFormValues) {
    try {
      await leaveReview.mutateAsync(review satisfies NewReview);
      onSaved();
    } catch (error) {
      applyMutationError(setError, error, ["rating", "comment"]);
    }
  }

  return (
    <form
      noValidate
      onSubmit={(event) => void handleSubmit(submit)(event)}
      className="flex flex-col gap-4"
    >
      <Controller
        control={control}
        name="rating"
        render={({ field }) => (
          <StarRatingInput
            ref={field.ref}
            value={field.value}
            onChange={field.onChange}
            error={errors.rating?.message}
          />
        )}
      />
      <TextAreaField
        label="Your review"
        rows={4}
        maxLength={1000}
        placeholder="Was the item as described? How was the seller?"
        error={errors.comment?.message}
        {...register("comment")}
      />
      <FormAlert message={errors.root?.serverError?.message} />
      <Button type="submit" size="lg" disabled={isSubmitting}>
        {isSubmitting ? "Posting…" : "Post review"}
      </Button>
    </form>
  );
}
