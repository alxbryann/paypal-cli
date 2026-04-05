#!/usr/bin/env bun
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { loadConfig, saveConfig, removeConfig } from "../config";
import { clearTokenCache, getAccessToken, getCachedTokenState } from "../services/auth";
import { listTransactions } from "../services/transaction";
import { getOrder } from "../services/order";
import { listInvoices, getInvoice } from "../services/invoice";
import { listDisputes, getDispute } from "../services/dispute";
import { getSubscription, listSubscriptionTransactions } from "../services/subscription";
import { getPayout, getPayoutItem } from "../services/payout";
import { getCapture, getAuthorization, getRefund } from "../services/payment";
import { getBalance } from "../services/balance";
import { listProducts, getProduct } from "../services/product";
import { listWebhooks, getWebhook } from "../services/webhook";
import { maskClientId } from "../formatters";
import { toReportingRange } from "../dateRange";
import type { PayPalCredentials } from "../schemas/config";

const server = new McpServer({
  name: "paypal-cli",
  version: "0.1.0",
  description: [
    "Read-only PayPal merchant REST helpers (OAuth client credentials).",
    "",
    "Financial data returned here may be sent to the AI provider — use only if acceptable.",
    "",
    "Flow: configure_credentials (or use env vars) → list_transactions / get_order → logout when done.",
  ].join("\n"),
});

server.tool(
  "configure_credentials",
  "Save PayPal REST client id and secret to ~/.paypal-cli-config.json. Confirm with the user first; secrets are stored in plaintext.",
  {
    client_id: z.string().describe("PayPal REST app client ID"),
    client_secret: z.string().describe("PayPal REST app secret"),
    environment: z
      .enum(["sandbox", "live"])
      .optional()
      .default("sandbox")
      .describe("API environment"),
  },
  async ({ client_id, client_secret, environment }) => {
    const config: PayPalCredentials = {
      clientId: client_id,
      clientSecret: client_secret,
      environment,
    };
    await saveConfig(config);
    return {
      content: [
        {
          type: "text",
          text: `Saved PayPal credentials for ${environment}. Recommend chmod 600 ~/.paypal-cli-config.json`,
        },
      ],
    };
  },
);

server.tool(
  "logout",
  "Remove saved credential file and clear in-memory OAuth token cache.",
  {},
  async () => {
    clearTokenCache();
    await removeConfig();
    return {
      content: [
        {
          type: "text",
          text: "Cleared PayPal CLI credential file (if any) and token cache.",
        },
      ],
    };
  },
);

server.tool(
  "session_info",
  "Current environment, masked client id, and access token expiry (fetches token if needed).",
  {},
  async () => {
    const config = await loadConfig();
    let tok = getCachedTokenState();
    if (!tok) {
      tok = await getAccessToken(config);
    }
    const text = JSON.stringify(
      {
        environment: config.environment,
        client_id: maskClientId(config.clientId),
        access_token_expires_at: new Date(tok.expiresAtMs).toISOString(),
      },
      null,
      2,
    );
    return { content: [{ type: "text", text }] };
  },
);

server.tool(
  "list_transactions",
  "List merchant transactions via GET /v1/reporting/transactions. Max 31 calendar days between from and to (YYYY-MM-DD).",
  {
    from: z.string().describe("Start date YYYY-MM-DD (UTC)"),
    to: z.string().describe("End date YYYY-MM-DD (UTC)"),
    page: z.number().int().min(1).optional().describe("Page number, default 1"),
  },
  async ({ from, to, page }) => {
    const config = await loadConfig();
    const { startDate, endDate } = toReportingRange(from, to);
    const data = await listTransactions(config, {
      startDate,
      endDate,
      page: page ?? 1,
      pageSize: 100,
    });
    return {
      content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
    };
  },
);

server.tool(
  "get_order",
  "Fetch checkout order JSON via GET /v2/checkout/orders/{id}.",
  {
    order_id: z.string().describe("PayPal order ID"),
  },
  async ({ order_id }) => {
    const config = await loadConfig();
    const order = await getOrder(order_id, config);
    return {
      content: [{ type: "text", text: JSON.stringify(order, null, 2) }],
    };
  },
);

server.tool(
  "list_invoices",
  "List invoices via GET /v2/invoicing/invoices.",
  {
    page: z.number().int().min(1).optional().describe("Page number"),
    page_size: z.number().int().min(1).max(100).optional().describe("Items per page"),
  },
  async ({ page, page_size }) => {
    const config = await loadConfig();
    const data = await listInvoices(config, { page, pageSize: page_size });
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  },
);

server.tool(
  "get_invoice",
  "Fetch a single invoice via GET /v2/invoicing/invoices/{invoice_id}.",
  {
    invoice_id: z.string().describe("PayPal invoice ID"),
  },
  async ({ invoice_id }) => {
    const config = await loadConfig();
    const data = await getInvoice(invoice_id, config);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  },
);

server.tool(
  "list_disputes",
  "List disputes via GET /v1/customer/disputes.",
  {
    start_time: z.string().optional().describe("Start date YYYY-MM-DD"),
    dispute_state: z.string().optional().describe("Dispute state filter"),
    page: z.number().int().min(1).optional().describe("Page number"),
  },
  async ({ start_time, dispute_state, page }) => {
    const config = await loadConfig();
    const data = await listDisputes(config, {
      startTime: start_time,
      disputeState: dispute_state,
      page,
    });
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  },
);

server.tool(
  "get_dispute",
  "Fetch a single dispute via GET /v1/customer/disputes/{dispute_id}.",
  {
    dispute_id: z.string().describe("PayPal dispute ID"),
  },
  async ({ dispute_id }) => {
    const config = await loadConfig();
    const data = await getDispute(dispute_id, config);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  },
);

server.tool(
  "get_subscription",
  "Fetch subscription details via GET /v1/billing/subscriptions/{id}.",
  {
    subscription_id: z.string().describe("PayPal subscription ID"),
  },
  async ({ subscription_id }) => {
    const config = await loadConfig();
    const data = await getSubscription(subscription_id, config);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  },
);

server.tool(
  "list_subscription_transactions",
  "List transactions for a subscription via GET /v1/billing/subscriptions/{id}/transactions.",
  {
    subscription_id: z.string().describe("PayPal subscription ID"),
    from: z.string().describe("Start date YYYY-MM-DD"),
    to: z.string().describe("End date YYYY-MM-DD"),
  },
  async ({ subscription_id, from, to }) => {
    const config = await loadConfig();
    const data = await listSubscriptionTransactions(subscription_id, config, {
      startTime: from,
      endTime: to,
    });
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  },
);

server.tool(
  "get_payout",
  "Fetch payout batch via GET /v1/payments/payouts/{payout_batch_id}.",
  {
    payout_batch_id: z.string().describe("PayPal payout batch ID"),
  },
  async ({ payout_batch_id }) => {
    const config = await loadConfig();
    const data = await getPayout(payout_batch_id, config);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  },
);

server.tool(
  "get_payout_item",
  "Fetch a payout item via GET /v1/payments/payouts-item/{payout_item_id}.",
  {
    payout_item_id: z.string().describe("PayPal payout item ID"),
  },
  async ({ payout_item_id }) => {
    const config = await loadConfig();
    const data = await getPayoutItem(payout_item_id, config);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  },
);

server.tool(
  "get_capture",
  "Fetch a payment capture via GET /v2/payments/captures/{capture_id}.",
  {
    capture_id: z.string().describe("PayPal capture ID"),
  },
  async ({ capture_id }) => {
    const config = await loadConfig();
    const data = await getCapture(capture_id, config);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  },
);

server.tool(
  "get_authorization",
  "Fetch a payment authorization via GET /v2/payments/authorizations/{authorization_id}.",
  {
    authorization_id: z.string().describe("PayPal authorization ID"),
  },
  async ({ authorization_id }) => {
    const config = await loadConfig();
    const data = await getAuthorization(authorization_id, config);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  },
);

server.tool(
  "get_refund",
  "Fetch a refund via GET /v2/payments/refunds/{refund_id}.",
  {
    refund_id: z.string().describe("PayPal refund ID"),
  },
  async ({ refund_id }) => {
    const config = await loadConfig();
    const data = await getRefund(refund_id, config);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  },
);

server.tool(
  "get_balance",
  "Fetch account balances via GET /v1/reporting/balances.",
  {
    as_of_time: z.string().optional().describe("ISO date/time for balance snapshot"),
    currency_code: z.string().optional().describe("Filter by currency code"),
  },
  async ({ as_of_time, currency_code }) => {
    const config = await loadConfig();
    const data = await getBalance(config, { asOfTime: as_of_time, currencyCode: currency_code });
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  },
);

server.tool(
  "list_products",
  "List catalog products via GET /v1/catalogs/products.",
  {
    page: z.number().int().min(1).optional().describe("Page number"),
    page_size: z.number().int().min(1).max(100).optional().describe("Items per page"),
  },
  async ({ page, page_size }) => {
    const config = await loadConfig();
    const data = await listProducts(config, { page, pageSize: page_size });
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  },
);

server.tool(
  "get_product",
  "Fetch a catalog product via GET /v1/catalogs/products/{product_id}.",
  {
    product_id: z.string().describe("PayPal product ID"),
  },
  async ({ product_id }) => {
    const config = await loadConfig();
    const data = await getProduct(product_id, config);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  },
);

server.tool(
  "list_webhooks",
  "List registered webhooks via GET /v1/notifications/webhooks.",
  {},
  async () => {
    const config = await loadConfig();
    const data = await listWebhooks(config);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  },
);

server.tool(
  "get_webhook",
  "Fetch a webhook via GET /v1/notifications/webhooks/{webhook_id}.",
  {
    webhook_id: z.string().describe("PayPal webhook ID"),
  },
  async ({ webhook_id }) => {
    const config = await loadConfig();
    const data = await getWebhook(webhook_id, config);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  },
);

const transport = new StdioServerTransport();
await server.connect(transport);
console.error(
  "[paypal-cli-mcp] server running — tools: configure_credentials, logout, session_info, list_transactions, get_order, list_invoices, get_invoice, list_disputes, get_dispute, get_subscription, list_subscription_transactions, get_payout, get_payout_item, get_capture, get_authorization, get_refund, get_balance, list_products, get_product, list_webhooks, get_webhook",
);
