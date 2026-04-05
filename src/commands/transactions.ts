import chalk from "chalk";
import Table from "cli-table3";
import ora from "ora";
import { loadConfig } from "../config";
import { listTransactions } from "../services/transaction";
import { toReportingRange } from "../dateRange";
import { pickTransactionRow } from "../formatters";
import { PayPalError } from "../http";

const args = process.argv.slice(2);

if (args.length < 2) {
  console.log(`Usage: paypal-cli transactions <from> <to> [page]

  from, to   Calendar dates YYYY-MM-DD (UTC day bounds)
  page       Optional page number (default 1)

PayPal allows at most 31 days per request.
`);
  process.exit(1);
}

const [from, to, pageStr] = args;
let startDate: string;
let endDate: string;
try {
  ({ startDate, endDate } = toReportingRange(from!, to!));
} catch (e) {
  console.error(chalk.red(e instanceof Error ? e.message : String(e)));
  process.exit(1);
}

const page = pageStr ? Number.parseInt(pageStr, 10) : 1;
if (pageStr && (Number.isNaN(page) || page < 1)) {
  console.error(chalk.red("page must be a positive integer"));
  process.exit(1);
}

const spinner = ora("Fetching transactions…").start();
try {
  const config = await loadConfig();
  const data = await listTransactions(config, {
    startDate,
    endDate,
    page,
    pageSize: 100,
  });
  spinner.stop();

  const rows = data.transaction_details ?? [];
  const table = new Table({
    head: ["Date", "ID", "Amount", "Status", "Subject"],
    wordWrap: true,
  });
  for (const detail of rows) {
    const r = pickTransactionRow(detail);
    table.push([r.date, r.id, r.amount, r.status, r.name]);
  }
  console.log(table.toString());
  const total = data.total_items;
  const pages = data.total_pages;
  if (total !== undefined || pages !== undefined) {
    console.log(
      chalk.dim(
        `Page ${data.page ?? page}${total !== undefined ? ` · ${total} items` : ""}${pages !== undefined ? ` · ${pages} pages` : ""}`,
      ),
    );
  }
  if (rows.length === 0) {
    console.log(chalk.dim("No transactions in this range."));
  }
} catch (e) {
  spinner.stop();
  if (e instanceof PayPalError) {
    console.error(chalk.red(e.message));
    process.exit(1);
  }
  console.error(chalk.red(e instanceof Error ? e.message : String(e)));
  process.exit(1);
}
