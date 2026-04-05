import { Hono } from "hono";
import { cors } from "hono/cors";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { loadConfig } from "../config";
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
import { getAccessToken, getCachedTokenState } from "../services/auth";
import { toReportingRange } from "../dateRange";
import { maskClientId } from "../formatters";
import { PayPalError } from "../http";
import type { PayPalCredentials } from "../schemas/config";

type Variables = { config: PayPalCredentials };

const app = new Hono<{ Variables: Variables }>();

app.onError((err, _c) => {
  if (err instanceof PayPalError) {
    return Response.json({ error: err.message }, { status: err.statusCode });
  }
  return Response.json(
    { error: err instanceof Error ? err.message : String(err) },
    { status: 500 },
  );
});

app.use("*", cors());

app.use("/api/*", async (c, next) => {
  const config = await loadConfig();
  c.set("config", config);
  await next();
});

const transactionsQuery = z.object({
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  page: z.coerce.number().int().min(1).optional(),
});

app.get(
  "/api/transactions",
  zValidator("query", transactionsQuery),
  async (c) => {
    const config = c.get("config");
    const q = c.req.valid("query");
    let startDate: string;
    let endDate: string;
    try {
      ({ startDate, endDate } = toReportingRange(q.from, q.to));
    } catch (e) {
      return c.json(
        { error: e instanceof Error ? e.message : String(e) },
        400,
      );
    }
    const data = await listTransactions(config, {
      startDate,
      endDate,
      page: q.page ?? 1,
      pageSize: 100,
    });
    return c.json(data);
  },
);

app.get("/api/orders/:id", async (c) => {
  const config = c.get("config");
  const id = c.req.param("id");
  const order = await getOrder(id, config);
  return c.json(order);
});

app.get("/api/whoami", async (c) => {
  const config = c.get("config");
  let tok = getCachedTokenState();
  if (!tok) {
    tok = await getAccessToken(config);
  }
  return c.json({
    environment: config.environment,
    client_id: maskClientId(config.clientId),
    access_token_expires_at: new Date(tok.expiresAtMs).toISOString(),
  });
});

app.get("/api/health", async (c) => {
  const config = c.get("config");
  await getAccessToken(config);
  return c.json({ ok: true });
});

// Invoices
const invoicesQuery = z.object({
  page: z.coerce.number().int().min(1).optional(),
  page_size: z.coerce.number().int().min(1).max(100).optional(),
});

app.get("/api/invoices", zValidator("query", invoicesQuery), async (c) => {
  const config = c.get("config");
  const q = c.req.valid("query");
  const data = await listInvoices(config, { page: q.page, pageSize: q.page_size });
  return c.json(data);
});

app.get("/api/invoices/:id", async (c) => {
  const config = c.get("config");
  const data = await getInvoice(c.req.param("id"), config);
  return c.json(data);
});

// Disputes
const disputesQuery = z.object({
  start_time: z.string().optional(),
  dispute_state: z.string().optional(),
  page: z.coerce.number().int().min(1).optional(),
  page_size: z.coerce.number().int().min(1).optional(),
});

app.get("/api/disputes", zValidator("query", disputesQuery), async (c) => {
  const config = c.get("config");
  const q = c.req.valid("query");
  const data = await listDisputes(config, {
    startTime: q.start_time,
    disputeState: q.dispute_state,
    page: q.page,
    pageSize: q.page_size,
  });
  return c.json(data);
});

app.get("/api/disputes/:id", async (c) => {
  const config = c.get("config");
  const data = await getDispute(c.req.param("id"), config);
  return c.json(data);
});

// Subscriptions
app.get("/api/subscriptions/:id", async (c) => {
  const config = c.get("config");
  const data = await getSubscription(c.req.param("id"), config);
  return c.json(data);
});

const subscriptionTxQuery = z.object({
  from: z.string(),
  to: z.string(),
});

app.get(
  "/api/subscriptions/:id/transactions",
  zValidator("query", subscriptionTxQuery),
  async (c) => {
    const config = c.get("config");
    const q = c.req.valid("query");
    const data = await listSubscriptionTransactions(c.req.param("id"), config, {
      startTime: q.from,
      endTime: q.to,
    });
    return c.json(data);
  },
);

// Payouts
app.get("/api/payouts/:id", async (c) => {
  const config = c.get("config");
  const data = await getPayout(c.req.param("id"), config);
  return c.json(data);
});

app.get("/api/payout-items/:id", async (c) => {
  const config = c.get("config");
  const data = await getPayoutItem(c.req.param("id"), config);
  return c.json(data);
});

// Payment objects
app.get("/api/captures/:id", async (c) => {
  const config = c.get("config");
  const data = await getCapture(c.req.param("id"), config);
  return c.json(data);
});

app.get("/api/authorizations/:id", async (c) => {
  const config = c.get("config");
  const data = await getAuthorization(c.req.param("id"), config);
  return c.json(data);
});

app.get("/api/refunds/:id", async (c) => {
  const config = c.get("config");
  const data = await getRefund(c.req.param("id"), config);
  return c.json(data);
});

// Balance
const balanceQuery = z.object({
  as_of_time: z.string().optional(),
  currency_code: z.string().optional(),
});

app.get("/api/balance", zValidator("query", balanceQuery), async (c) => {
  const config = c.get("config");
  const q = c.req.valid("query");
  const data = await getBalance(config, { asOfTime: q.as_of_time, currencyCode: q.currency_code });
  return c.json(data);
});

// Products
const productsQuery = z.object({
  page: z.coerce.number().int().min(1).optional(),
  page_size: z.coerce.number().int().min(1).max(100).optional(),
});

app.get("/api/products", zValidator("query", productsQuery), async (c) => {
  const config = c.get("config");
  const q = c.req.valid("query");
  const data = await listProducts(config, { page: q.page, pageSize: q.page_size });
  return c.json(data);
});

app.get("/api/products/:id", async (c) => {
  const config = c.get("config");
  const data = await getProduct(c.req.param("id"), config);
  return c.json(data);
});

// Webhooks
app.get("/api/webhooks", async (c) => {
  const config = c.get("config");
  const data = await listWebhooks(config);
  return c.json(data);
});

app.get("/api/webhooks/:id", async (c) => {
  const config = c.get("config");
  const data = await getWebhook(c.req.param("id"), config);
  return c.json(data);
});

export default app;
