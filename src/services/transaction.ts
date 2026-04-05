import type { PayPalCredentials } from "../schemas/config";
import { getJson } from "../http";
import { getAccessToken } from "./auth";
import {
  ReportingTransactionsResponseSchema,
  type ReportingTransactionsResponse,
} from "../schemas/paypal";

export type ListTransactionsParams = {
  startDate: string;
  endDate: string;
  page?: number;
  pageSize?: number;
  fields?: string;
};

function encodeQuery(params: Record<string, string | number | undefined>): string {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== "") q.set(k, String(v));
  }
  const s = q.toString();
  return s ? `?${s}` : "";
}

export async function listTransactions(
  credentials: PayPalCredentials,
  p: ListTransactionsParams,
): Promise<ReportingTransactionsResponse> {
  const { accessToken } = await getAccessToken(credentials);
  const query = encodeQuery({
    start_date: p.startDate,
    end_date: p.endDate,
    page: p.page,
    page_size: p.pageSize,
    fields: p.fields,
  });
  return getJson(
    `/v1/reporting/transactions${query}`,
    credentials,
    accessToken,
    ReportingTransactionsResponseSchema,
  );
}
