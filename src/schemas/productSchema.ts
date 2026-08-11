import { z } from "zod/v4";

export const productDraftSchema = z.object({
  name: z.string().trim().min(2, "Product name must be at least 2 characters").max(120),
  code: z.string().trim().min(2, "Product code is required").max(50).regex(/^[A-Z0-9_]+$/, "Use uppercase letters, numbers, and underscores"),
  description: z.string().max(500, "Description must be 500 characters or less"),
  owner: z.string().max(120),
  active: z.boolean(),
});
