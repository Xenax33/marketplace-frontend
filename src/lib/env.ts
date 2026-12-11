import { z } from "zod";

export const apiBaseUrl = z
  .url({ error: "Set NEXT_PUBLIC_API_URL in .env.local (see .env.example)." })
  .parse(process.env.NEXT_PUBLIC_API_URL);
