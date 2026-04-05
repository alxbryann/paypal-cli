import { z } from "zod";

/** Minimal validation; PayPal may add fields or vary shapes per transaction */
export const ReportingTransactionsResponseSchema = z
  .object({
    transaction_details: z.array(z.record(z.string(), z.unknown())).optional(),
    total_items: z.number().optional(),
    total_pages: z.number().optional(),
    page: z.number().optional(),
    links: z.array(z.record(z.string(), z.unknown())).optional(),
  })
  .passthrough();

export type ReportingTransactionsResponse = z.infer<
  typeof ReportingTransactionsResponseSchema
>;

export const OrderResponseSchema = z
  .object({
    id: z.string(),
    status: z.string().optional(),
    intent: z.string().optional(),
  })
  .passthrough();

export type OrderResponse = z.infer<typeof OrderResponseSchema>;

export const InvoiceSchema = z.object({ id: z.string().optional() }).passthrough();
export type Invoice = z.infer<typeof InvoiceSchema>;

export const InvoiceListResponseSchema = z
  .object({
    total_items: z.number().optional(),
    total_pages: z.number().optional(),
    items: z.array(InvoiceSchema).optional(),
    links: z.array(z.record(z.string(), z.unknown())).optional(),
  })
  .passthrough();
export type InvoiceListResponse = z.infer<typeof InvoiceListResponseSchema>;

export const DisputeSchema = z.object({ dispute_id: z.string().optional() }).passthrough();
export type Dispute = z.infer<typeof DisputeSchema>;

export const DisputeListResponseSchema = z
  .object({
    items: z.array(DisputeSchema).optional(),
    links: z.array(z.record(z.string(), z.unknown())).optional(),
  })
  .passthrough();
export type DisputeListResponse = z.infer<typeof DisputeListResponseSchema>;

export const SubscriptionSchema = z.object({ id: z.string().optional() }).passthrough();
export type Subscription = z.infer<typeof SubscriptionSchema>;

export const SubscriptionTransactionsResponseSchema = z
  .object({
    transactions: z.array(z.record(z.string(), z.unknown())).optional(),
    links: z.array(z.record(z.string(), z.unknown())).optional(),
  })
  .passthrough();
export type SubscriptionTransactionsResponse = z.infer<typeof SubscriptionTransactionsResponseSchema>;

export const PayoutSchema = z.object({ batch_header: z.record(z.string(), z.unknown()).optional() }).passthrough();
export type Payout = z.infer<typeof PayoutSchema>;

export const PayoutItemSchema = z.object({ payout_item_id: z.string().optional() }).passthrough();
export type PayoutItem = z.infer<typeof PayoutItemSchema>;

export const CaptureSchema = z.object({ id: z.string().optional() }).passthrough();
export type Capture = z.infer<typeof CaptureSchema>;

export const AuthorizationSchema = z.object({ id: z.string().optional() }).passthrough();
export type Authorization = z.infer<typeof AuthorizationSchema>;

export const RefundSchema = z.object({ id: z.string().optional() }).passthrough();
export type Refund = z.infer<typeof RefundSchema>;

export const BalanceResponseSchema = z
  .object({
    balances: z.array(z.record(z.string(), z.unknown())).optional(),
    account_id: z.string().optional(),
    as_of_time: z.string().optional(),
  })
  .passthrough();
export type BalanceResponse = z.infer<typeof BalanceResponseSchema>;

export const ProductSchema = z.object({ id: z.string().optional() }).passthrough();
export type Product = z.infer<typeof ProductSchema>;

export const ProductListResponseSchema = z
  .object({
    total_items: z.number().optional(),
    total_pages: z.number().optional(),
    products: z.array(ProductSchema).optional(),
    links: z.array(z.record(z.string(), z.unknown())).optional(),
  })
  .passthrough();
export type ProductListResponse = z.infer<typeof ProductListResponseSchema>;

export const WebhookSchema = z.object({ id: z.string().optional() }).passthrough();
export type Webhook = z.infer<typeof WebhookSchema>;

export const WebhookListResponseSchema = z
  .object({
    webhooks: z.array(WebhookSchema).optional(),
  })
  .passthrough();
export type WebhookListResponse = z.infer<typeof WebhookListResponseSchema>;
