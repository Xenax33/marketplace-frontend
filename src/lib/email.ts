import { z } from "zod";

export const emailSchema = z
  .string()
  .trim()
  .min(1, "Enter your email.")
  .pipe(z.email("Enter a valid email, like you@example.com."))
  .transform((email) => email.toLowerCase());
