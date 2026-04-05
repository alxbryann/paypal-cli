# PayPal CLI

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Manage PayPal **merchant** REST APIs from the terminal, a small local REST proxy, or an MCP server (Claude, etc.). Built with [Bun](https://bun.sh), TypeScript, [Zod](https://zod.dev), and [Hono](https://hono.dev).

This is **read-only** tooling: OAuth 2.0 client credentials, [transaction reporting](https://docs.paypal.ai/reference/api/rest/transactions/list-transactions), and [order lookup](https://developer.paypal.com/docs/api/orders/v2/). It does not create or capture payments.

## Install

```bash
cd paypal-cli
bun install
bun link   # optional: global `paypal-cli` command
```

Or run via `bun run /path/to/paypal-cli/index.ts <command>`.

## Configure credentials

**Recommended:** environment variables (no file on disk):

```bash
export PAYPAL_CLIENT_ID="your_client_id"
export PAYPAL_CLIENT_SECRET="your_secret"
export PAYPAL_ENV=sandbox   # or live
```

**Or** save to `~/.paypal-cli-config.json`:

```bash
paypal-cli configure <client_id> <client_secret> [sandbox|live]
```

That file is **plaintext**. Restrict permissions and never commit it:

```bash
chmod 600 ~/.paypal-cli-config.json
```

`paypal-cli logout` deletes the file and clears the in-memory access token cache.

**Warning:** putting the secret on the command line can leave it in shell history; prefer env vars.

## CLI usage

```bash
paypal-cli health
paypal-cli whoami
paypal-cli transactions 2026-01-01 2026-01-31
paypal-cli transactions 2026-01-01 2026-01-15 2   # page 2
paypal-cli order <ORDER_ID>
paypal-cli logout
```

Reporting queries use `GET /v1/reporting/transactions`. PayPal allows **at most 31 days** per request; dates are interpreted as UTC calendar days (`YYYY-MM-DD`).

## REST API

```bash
paypal-cli server
```

Listens on **http://localhost:3201** (override with `PORT`). **No authentication** and open CORS — same caveats as any local dev proxy: do not expose to the network, stop when idle.

| Method | Path | Description |
|--------|------|-------------|
| GET | /api/transactions?from=YYYY-MM-DD&to=YYYY-MM-DD&page=1 | Reporting transactions JSON |
| GET | /api/orders/:id | Checkout order JSON |
| GET | /api/whoami | Environment, masked client id, token expiry |
| GET | /api/health | OAuth token check |

Example:

```bash
curl "http://localhost:3201/api/transactions?from=2026-01-01&to=2026-01-07"
```

## MCP (Cursor / Claude Code / Desktop)

The repository includes MCP configuration templates:

| File | Use |
|------|-----|
| [`.mcp.json`](.mcp.json) | Claude Code–style project MCP (`bun run mcp.ts`) |
| [`.cursor/mcp.json`](.cursor/mcp.json) | Cursor: open the **repository root** as the workspace so the server starts with the correct working directory |

Entry point: [`mcp.ts`](mcp.ts) (sets `cwd` to the repository root, then loads [`src/mcp/index.ts`](src/mcp/index.ts)).

**Credentials for the MCP process:** add `env` to the server block, or configure once via the `configure_credentials` tool:

```json
{
  "mcpServers": {
    "paypal-cli": {
      "command": "bun",
      "args": ["run", "mcp.ts"],
      "env": {
        "PAYPAL_CLIENT_ID": "your_client_id",
        "PAYPAL_CLIENT_SECRET": "your_secret",
        "PAYPAL_ENV": "sandbox"
      }
    }
  }
}
```

If your client does **not** use the project folder as cwd (e.g. some **Claude Desktop** setups), use an **absolute** path to the script (works from any cwd):

```json
"args": ["run", "/absolute/path/to/paypal-cli/mcp.ts"]
```

Use the full path to `bun` in Desktop if `bun` is not on `PATH` (`which bun`).

### Tools

| Tool | Description |
|------|-------------|
| `configure_credentials` | Write client id/secret to `~/.paypal-cli-config.json` |
| `logout` | Remove file + clear token cache |
| `session_info` | Environment and token expiry |
| `list_transactions` | Reporting API (`from`, `to`, optional `page`) |
| `get_order` | `GET /v2/checkout/orders/{id}` |

Financial data sent through MCP is visible to your AI provider — use only if that is acceptable.

## PayPal API references

- [REST API base URLs & requests](https://docs.paypal.ai/developer/how-to/api/make-api-requests) — Sandbox `https://api-m.sandbox.paypal.com`, live `https://api-m.paypal.com`
- [Get an access token](https://docs.paypal.ai/developer/how-to/api/get-started) — `POST /v1/oauth2/token` with `grant_type=client_credentials`
- [List transactions](https://docs.paypal.ai/reference/api/rest/transactions/list-transactions)

## Security

- **Unofficial** convenience tool; not endorsed by PayPal. Review the code before use.
- Client secret and access tokens are sensitive; env vars or a locked-down config file are preferred.
- Local REST server has **no auth**; treat your machine as the trust boundary.

## License

[MIT](LICENSE). This project is not affiliated with or endorsed by PayPal.

## Development

Clone the repository, then run `bun install`. For a fork or a new remote, update the `repository`, `bugs`, and `homepage` fields in `package.json` so they match the canonical Git URL.

Credentials belong in environment variables or `~/.paypal-cli-config.json` (keep that file out of version control). Do not commit PayPal client secrets or embed them in `.mcp.json` or in documentation.
