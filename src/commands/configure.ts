import chalk from "chalk";
import { saveConfig } from "../config";
import type { PayPalCredentials } from "../schemas/config";
import { PayPalEnvironmentSchema } from "../schemas/config";
import { CONFIG_PATH } from "../constants";

const args = process.argv.slice(2);

function usage(): never {
  console.log(`Usage: paypal-cli configure <client_id> <client_secret> [sandbox|live]

${chalk.yellow("Warning:")} passing the secret on the command line may store it in shell history.
Prefer environment variables: PAYPAL_CLIENT_ID, PAYPAL_CLIENT_SECRET, PAYPAL_ENV=sandbox|live
`);
  process.exit(1);
}

if (args.length < 2) usage();

const [clientId, clientSecret, envArg] = args;
const envParsed = PayPalEnvironmentSchema.safeParse(envArg ?? "sandbox");
if (!envParsed.success) {
  console.error(chalk.red("environment must be sandbox or live"));
  process.exit(1);
}

const config: PayPalCredentials = {
  clientId: clientId!,
  clientSecret: clientSecret!,
  environment: envParsed.data,
};

await saveConfig(config);
console.log(chalk.green(`Saved credentials to ${CONFIG_PATH}`));
console.log(chalk.dim("chmod 600 that file in shared environments."));
