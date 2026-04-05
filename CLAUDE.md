# PayPal CLI

## Invoke

When the user says "invoke paypal cli" or "open paypal cli", run:

```bash
paypal-cli banner
```

The command prints a **plain-text status line first**, then the ASCII logo (tool output may collapse the art behind “+N lines”—that is normal). After it runs, **reply in natural language**: confirm PayPal CLI is available and ask what the user wants to do next. Do **not** treat the user’s request as empty or say the message “came through empty.” For the full command list, `paypal-cli --help`.

When offering examples, **only reference what this CLI actually supports** (merchant APIs): `configure` / `logout`, `transactions` (date range), `order` (checkout order id), `whoami`, `health`, local `server`, and `mcp`. Do **not** imply consumer features such as wallet balance or invoices unless the user has added those commands.
