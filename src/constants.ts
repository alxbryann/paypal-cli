import { homedir } from "node:os";
import { join } from "node:path";

export const CONFIG_FILENAME = ".paypal-cli-config.json";

export const CONFIG_PATH = join(homedir(), CONFIG_FILENAME);

export const DEFAULT_SERVER_PORT = 3201;

export const PAYPAL_SANDBOX_BASE = "https://api-m.sandbox.paypal.com";

export const PAYPAL_LIVE_BASE = "https://api-m.paypal.com";

export const TOKEN_SKEW_MS = 60_000;

export const MAX_REPORTING_RANGE_MS = 31 * 24 * 60 * 60 * 1000;
