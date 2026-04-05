import type { PayPalCredentials } from "../schemas/config";
import { getJson } from "../http";
import { getAccessToken } from "./auth";
import {
  DisputeListResponseSchema,
  type DisputeListResponse,
  DisputeSchema,
  type Dispute,
} from "../schemas/paypal";

function encodeQuery(params: Record<string, string | number | undefined>): string {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== "") q.set(k, String(v));
  }
  const s = q.toString();
  return s ? `?${s}` : "";
}

export type ListDisputesParams = {
  startTime?: string;
  disputeState?: string;
  page?: number;
  pageSize?: number;
};

export async function listDisputes(
  credentials: PayPalCredentials,
  params: ListDisputesParams = {},
): Promise<DisputeListResponse> {
  const { accessToken } = await getAccessToken(credentials);
  const query = encodeQuery({
    start_time: params.startTime,
    dispute_state: params.disputeState,
    page: params.page,
    page_size: params.pageSize,
  });
  return getJson(`/v1/customer/disputes${query}`, credentials, accessToken, DisputeListResponseSchema);
}

export async function getDispute(
  disputeId: string,
  credentials: PayPalCredentials,
): Promise<Dispute> {
  const { accessToken } = await getAccessToken(credentials);
  return getJson(
    `/v1/customer/disputes/${encodeURIComponent(disputeId)}`,
    credentials,
    accessToken,
    DisputeSchema,
  );
}
