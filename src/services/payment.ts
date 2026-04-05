import type { PayPalCredentials } from "../schemas/config";
import { getJson } from "../http";
import { getAccessToken } from "./auth";
import {
  CaptureSchema,
  type Capture,
  AuthorizationSchema,
  type Authorization,
  RefundSchema,
  type Refund,
} from "../schemas/paypal";

export async function getCapture(
  captureId: string,
  credentials: PayPalCredentials,
): Promise<Capture> {
  const { accessToken } = await getAccessToken(credentials);
  return getJson(
    `/v2/payments/captures/${encodeURIComponent(captureId)}`,
    credentials,
    accessToken,
    CaptureSchema,
  );
}

export async function getAuthorization(
  authorizationId: string,
  credentials: PayPalCredentials,
): Promise<Authorization> {
  const { accessToken } = await getAccessToken(credentials);
  return getJson(
    `/v2/payments/authorizations/${encodeURIComponent(authorizationId)}`,
    credentials,
    accessToken,
    AuthorizationSchema,
  );
}

export async function getRefund(
  refundId: string,
  credentials: PayPalCredentials,
): Promise<Refund> {
  const { accessToken } = await getAccessToken(credentials);
  return getJson(
    `/v2/payments/refunds/${encodeURIComponent(refundId)}`,
    credentials,
    accessToken,
    RefundSchema,
  );
}
