import type { PayPalCredentials } from "../schemas/config";
import { getJson } from "../http";
import { getAccessToken } from "./auth";
import { BalanceResponseSchema, type BalanceResponse } from "../schemas/paypal";

export type GetBalanceParams = {
  asOfTime?: string;
  currencyCode?: string;
};

export async function getBalance(
  credentials: PayPalCredentials,
  params: GetBalanceParams = {},
): Promise<BalanceResponse> {
  const { accessToken } = await getAccessToken(credentials);
  const q = new URLSearchParams();
  if (params.asOfTime) q.set("as_of_time", params.asOfTime);
  if (params.currencyCode) q.set("currency_code", params.currencyCode);
  const qs = q.toString();
  return getJson(
    `/v1/reporting/balances${qs ? `?${qs}` : ""}`,
    credentials,
    accessToken,
    BalanceResponseSchema,
  );
}
