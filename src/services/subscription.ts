import type { PayPalCredentials } from "../schemas/config";
import { getJson } from "../http";
import { getAccessToken } from "./auth";
import {
  SubscriptionSchema,
  type Subscription,
  SubscriptionTransactionsResponseSchema,
  type SubscriptionTransactionsResponse,
} from "../schemas/paypal";

export async function getSubscription(
  subscriptionId: string,
  credentials: PayPalCredentials,
): Promise<Subscription> {
  const { accessToken } = await getAccessToken(credentials);
  return getJson(
    `/v1/billing/subscriptions/${encodeURIComponent(subscriptionId)}`,
    credentials,
    accessToken,
    SubscriptionSchema,
  );
}

export async function listSubscriptionTransactions(
  subscriptionId: string,
  credentials: PayPalCredentials,
  params: { startTime: string; endTime: string },
): Promise<SubscriptionTransactionsResponse> {
  const { accessToken } = await getAccessToken(credentials);
  const q = new URLSearchParams({ start_time: params.startTime, end_time: params.endTime });
  return getJson(
    `/v1/billing/subscriptions/${encodeURIComponent(subscriptionId)}/transactions?${q}`,
    credentials,
    accessToken,
    SubscriptionTransactionsResponseSchema,
  );
}
