import type { PayPalCredentials } from "../schemas/config";
import { getJson } from "../http";
import { getAccessToken } from "./auth";
import {
  WebhookListResponseSchema,
  type WebhookListResponse,
  WebhookSchema,
  type Webhook,
} from "../schemas/paypal";

export async function listWebhooks(
  credentials: PayPalCredentials,
): Promise<WebhookListResponse> {
  const { accessToken } = await getAccessToken(credentials);
  return getJson(`/v1/notifications/webhooks`, credentials, accessToken, WebhookListResponseSchema);
}

export async function getWebhook(
  webhookId: string,
  credentials: PayPalCredentials,
): Promise<Webhook> {
  const { accessToken } = await getAccessToken(credentials);
  return getJson(
    `/v1/notifications/webhooks/${encodeURIComponent(webhookId)}`,
    credentials,
    accessToken,
    WebhookSchema,
  );
}
