import type { PayPalCredentials } from "../schemas/config";
import { getJson } from "../http";
import { getAccessToken } from "./auth";
import {
  ProductListResponseSchema,
  type ProductListResponse,
  ProductSchema,
  type Product,
} from "../schemas/paypal";

export type ListProductsParams = {
  page?: number;
  pageSize?: number;
  totalRequired?: boolean;
};

export async function listProducts(
  credentials: PayPalCredentials,
  params: ListProductsParams = {},
): Promise<ProductListResponse> {
  const { accessToken } = await getAccessToken(credentials);
  const q = new URLSearchParams();
  if (params.page !== undefined) q.set("page", String(params.page));
  if (params.pageSize !== undefined) q.set("page_size", String(params.pageSize));
  if (params.totalRequired !== undefined) q.set("total_required", String(params.totalRequired));
  const qs = q.toString();
  return getJson(
    `/v1/catalogs/products${qs ? `?${qs}` : ""}`,
    credentials,
    accessToken,
    ProductListResponseSchema,
  );
}

export async function getProduct(
  productId: string,
  credentials: PayPalCredentials,
): Promise<Product> {
  const { accessToken } = await getAccessToken(credentials);
  return getJson(
    `/v1/catalogs/products/${encodeURIComponent(productId)}`,
    credentials,
    accessToken,
    ProductSchema,
  );
}
