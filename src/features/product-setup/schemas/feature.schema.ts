import { z } from "zod";

export const featureSchema = z.object({
  category_name: z.string().min(1, "Feature Name is required"),
  category_code: z.string().min(1, "Feature Code is required").regex(/^[\p{L}\p{M}\p{N}_]+$/u, "Code may contain Thai/Latin letters, numbers, and underscores"),
  description: z.string().optional().default(""),
  is_active: z.boolean().default(true),
});

export type FeatureFormValues = z.infer<typeof featureSchema>;
