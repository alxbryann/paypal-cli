#!/usr/bin/env bun
import { dirname, resolve } from "node:path";
import { readFileSync } from "node:fs";
import chalk from "chalk";
import { printBanner } from "./src/ui/banner";

const ROOT = dirname(Bun.main);
const command = process.argv[2];

const pkgPath = resolve(ROOT, "package.json");
const currentVersion = JSON.parse(readFileSync(pkgPath, "utf-8")).version as string;

const commands: Record<string, string> = {
  banner: "src/commands/banner.ts",
  configure: "src/commands/configure.ts",
  logout: "src/commands/logout.ts",
  transactions: "src/commands/transactions.ts",
  order: "src/commands/order.ts",
  whoami: "src/commands/whoami.ts",
  health: "src/commands/health.ts",
  server: "server.ts",
  mcp: "mcp.ts",
};

if (!command || command === "help" || !commands[command]) {
  const d = chalk.dim;
  const c = chalk.cyan;
  const b = chalk.bold;

  await printBanner(currentVersion);

  console.log(`${b("Credentials")}
  ${c("configure")} ${d("<client_id> <secret> [sandbox|live]")}  Save API credentials (see README)
  ${c("logout")}                             Remove saved file + clear token cache

${b("Data")}
  ${c("transactions")} ${d("<from> <to> [page]")}   Reporting API (max 31 days, YYYY-MM-DD)
  ${c("order")} ${d("<order_id>")}              GET checkout order

${b("Session")}
  ${c("whoami")}                             Environment + token expiry (masked client id)
  ${c("health")}                             OAuth token probe
  ${c("banner")}                             Print ASCII banner only (good for narrow terminals)

${b("API")}
  ${c("server")}                             REST on http://localhost:3201
  ${c("mcp")}                                MCP stdio server

${d("Env:")} PAYPAL_CLIENT_ID, PAYPAL_CLIENT_SECRET, PAYPAL_ENV=sandbox|live (skip file)

${d("Usage:")} paypal-cli <command> [args...]
`);
  process.exit(command && command !== "help" ? 1 : 0);
}

const args = process.argv.slice(3);
const proc = Bun.spawn(["bun", "run", resolve(ROOT, commands[command]!), ...args], {
  stdio: ["inherit", "inherit", "inherit"],
});
const exitCode = await proc.exited;
process.exit(exitCode);
