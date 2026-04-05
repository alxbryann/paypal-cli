import chalk from "chalk";
import { loadConfig, credentialsSource } from "../config";
import { maskClientId } from "../formatters";
import { getCachedTokenState, getAccessToken } from "../services/auth";
import { PayPalError } from "../http";

try {
  const config = await loadConfig();
  let cached = getCachedTokenState();
  if (!cached) {
    cached = await getAccessToken(config);
  }
  const exp = new Date(cached.expiresAtMs);
  const info = {
    environment: config.environment,
    client_id: maskClientId(config.clientId),
    credentials_from: credentialsSource(),
    access_token_cached: true,
    access_token_expires_at: exp.toISOString(),
  };
  console.log(JSON.stringify(info, null, 2));
} catch (e) {
  if (e instanceof PayPalError) {
    console.error(chalk.red(e.message));
    process.exit(1);
  }
  console.error(chalk.red(e instanceof Error ? e.message : String(e)));
  process.exit(1);
}
