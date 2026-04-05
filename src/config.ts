import { existsSync, unlinkSync } from "node:fs";
import { PayPalCredentialsSchema, type PayPalCredentials } from "./schemas/config";
import { CONFIG_PATH } from "./constants";

export function envCredentials(): PayPalCredentials | null {
  const clientId = process.env.PAYPAL_CLIENT_ID?.trim();
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET?.trim();
  const env = process.env.PAYPAL_ENV?.trim().toLowerCase();
  if (!clientId || !clientSecret) return null;
  const environment =
    env === "live" ? "live" : "sandbox";
  return { clientId, clientSecret, environment };
}

export function credentialsSource(): "environment" | "file" {
  return envCredentials() ? "environment" : "file";
}

export async function loadConfig(): Promise<PayPalCredentials> {
  const fromEnv = envCredentials();
  if (fromEnv) {
    return fromEnv;
  }

  if (!existsSync(CONFIG_PATH)) {
    throw new Error(
      `No config found. Set PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET, or run: paypal-cli configure`,
    );
  }
  const text = await Bun.file(CONFIG_PATH).text();
  const parsed = PayPalCredentialsSchema.safeParse(JSON.parse(text));
  if (!parsed.success) {
    throw new Error(`Invalid config: ${parsed.error.message}`);
  }
  return parsed.data;
}

export async function saveConfig(config: PayPalCredentials): Promise<void> {
  const valid = PayPalCredentialsSchema.parse(config);
  await Bun.write(CONFIG_PATH, JSON.stringify(valid, null, 2));
}

export async function removeConfig(): Promise<void> {
  if (existsSync(CONFIG_PATH)) {
    unlinkSync(CONFIG_PATH);
  }
}

export function hasFileConfig(): boolean {
  return existsSync(CONFIG_PATH);
}
