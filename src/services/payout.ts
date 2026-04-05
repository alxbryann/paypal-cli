import type { PayPalCredentials } from "../schemas/config";
import { getJson } from "../http";
import { getAccessToken } from "./auth";
import {
  PayoutSchema,
  type Payout,
  PayoutItemSchema,
  type PayoutItem,
} from "../schemas/paypal";

export async function getPayout(
  payoutBatchId: string,
  credentials: PayPalCredentials,
): Promise<Payout> {
  const { accessToken } = await getAccessToken(credentials);
  return getJson(
    `/v1/payments/payouts/${encodeURIComponent(payoutBatchId)}`,
    credentials,
    accessToken,
    PayoutSchema,
  );
}

export async function getPayoutItem(
  payoutItemId: string,
  credentials: PayPalCredentials,
): Promise<PayoutItem> {
  const { accessToken } = await getAccessToken(credentials);
  return getJson(
    `/v1/payments/payouts-item/${encodeURIComponent(payoutItemId)}`,
    credentials,
    accessToken,
    PayoutItemSchema,
  );
}
