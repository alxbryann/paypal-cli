import chalk from "chalk";
import { removeConfig } from "../config";
import { clearTokenCache } from "../services/auth";
import { CONFIG_PATH } from "../constants";

clearTokenCache();
await removeConfig();

console.log(
  chalk.green(
    `Cleared in-memory token cache. Removed credential file if present (${CONFIG_PATH}).`,
  ),
);
