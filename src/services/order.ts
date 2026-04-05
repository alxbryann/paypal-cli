import type { PayPalCredentials } from "../schemas/config";
import { getJson } from "../http";
import { getAccessToken } from "./auth";
import { OrderResponseSchema, type OrderResponse } from "../schemas/paypal";

export async function getOrder(
  orderId: string,
  credentials: PayPalCredentials,
): Promise<OrderResponse> {
  const { accessToken } = await getAccessToken(credentials);
  const id = encodeURIComponent(orderId);
  return getJson(`/v2/checkout/orders/${id}`, credentials, accessToken, OrderResponseSchema);
}
