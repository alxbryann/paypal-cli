import { z } from "zod";

export const PayPalEnvironmentSchema = z.enum(["sandbox", "live"]);

export const PayPalCredentialsSchema = z.object({
  clientId: z.string().min(1),
  clientSecret: z.string().min(1),
  environment: PayPalEnvironmentSchema,
});

export type PayPalCredentials = z.infer<typeof PayPalCredentialsSchema>;
