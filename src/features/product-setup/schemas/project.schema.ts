import { z } from "zod";

export const projectSchema = z.object({
  project_name: z.string().min(1, "Project Name is required"),
  project_code: z.string().min(1, "Project Code is required").regex(/^[\p{L}\p{M}\p{N}_]+$/u, "Code may contain Thai/Latin letters, numbers, and underscores"),
  description: z.string().optional().default(""),
  is_active: z.boolean().default(true),
});

export type ProjectFormValues = z.infer<typeof projectSchema>;
