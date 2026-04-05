import type { PayPalCredentials } from "../schemas/config";
import { getJson } from "../http";
import { getAccessToken } from "./auth";
import {
  InvoiceListResponseSchema,
  type InvoiceListResponse,
  InvoiceSchema,
  type Invoice,
} from "../schemas/paypal";

function encodeQuery(params: Record<string, string | number | boolean | undefined>): string {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== "") q.set(k, String(v));
  }
  const s = q.toString();
  return s ? `?${s}` : "";
}

export type ListInvoicesParams = {
  page?: number;
  pageSize?: number;
  totalRequired?: boolean;
};

export async function listInvoices(
  credentials: PayPalCredentials,
  params: ListInvoicesParams = {},
): Promise<InvoiceListResponse> {
  const { accessToken } = await getAccessToken(credentials);
  const query = encodeQuery({
    page: params.page,
    page_size: params.pageSize,
    total_required: params.totalRequired,
  });
  return getJson(`/v2/invoicing/invoices${query}`, credentials, accessToken, InvoiceListResponseSchema);
}

export async function getInvoice(
  invoiceId: string,
  credentials: PayPalCredentials,
): Promise<Invoice> {
  const { accessToken } = await getAccessToken(credentials);
  return getJson(
    `/v2/invoicing/invoices/${encodeURIComponent(invoiceId)}`,
    credentials,
    accessToken,
    InvoiceSchema,
  );
}
