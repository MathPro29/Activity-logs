import { z } from "zod";

export const apiKeySchema = z.object({
  key_name: z.string().min(1, "API Key Name is required"),
  environment_code: z.string().min(1, "Environment is required"),
  expiration: z.enum(["30d", "90d", "365d", "never"]).default("365d"),
  description: z.string().optional().default(""),
});

export type ApiKeyFormValues = z.infer<typeof apiKeySchema>;
