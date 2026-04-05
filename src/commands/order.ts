import chalk from "chalk";
import ora from "ora";
import { loadConfig } from "../config";
import { getOrder } from "../services/order";
import { PayPalError } from "../http";

const args = process.argv.slice(2);

if (args.length < 1) {
  console.log(`Usage: paypal-cli order <order_id>

Fetches GET /v2/checkout/orders/{order_id}
`);
  process.exit(1);
}

const orderId = args[0]!;
const spinner = ora("Fetching order…").start();
try {
  const config = await loadConfig();
  const order = await getOrder(orderId, config);
  spinner.stop();
  console.log(JSON.stringify(order, null, 2));
} catch (e) {
  spinner.stop();
  if (e instanceof PayPalError) {
    console.error(chalk.red(e.message));
    process.exit(1);
  }
  console.error(chalk.red(e instanceof Error ? e.message : String(e)));
  process.exit(1);
}
