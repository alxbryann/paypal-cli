import chalk from "chalk";
import ora from "ora";
import { loadConfig } from "../config";
import { getAccessToken } from "../services/auth";
import { apiBase } from "../http";
import { PayPalError } from "../http";

const spinner = ora("Checking PayPal API (OAuth token)…").start();
try {
  const config = await loadConfig();
  await getAccessToken(config);
  spinner.stop();
  console.log(
    JSON.stringify(
      {
        ok: true,
        base_url: apiBase(config),
        environment: config.environment,
      },
      null,
      2,
    ),
  );
} catch (e) {
  spinner.stop();
  if (e instanceof PayPalError) {
    console.error(chalk.red(e.message));
    process.exit(1);
  }
  console.error(chalk.red(e instanceof Error ? e.message : String(e)));
  process.exit(1);
}
