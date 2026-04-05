import type { z } from "zod";
import type { PayPalCredentials } from "./schemas/config";
import {
  PAYPAL_LIVE_BASE,
  PAYPAL_SANDBOX_BASE,
} from "./constants";

export class PayPalError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "PayPalError";
  }
}

export function apiBase(credentials: PayPalCredentials): string {
  return credentials.environment === "live" ? PAYPAL_LIVE_BASE : PAYPAL_SANDBOX_BASE;
}

function parseErrorBody(body: string): string {
  try {
    const json = JSON.parse(body) as Record<string, unknown>;
    if (typeof json.message === "string") return json.message;
    if (typeof json.error === "string") return json.error;
    if (json.details && Array.isArray(json.details)) {
      const first = json.details[0] as { issue?: string; description?: string };
      if (first?.description) return first.description;
      if (first?.issue) return first.issue;
    }
    if (json.name && typeof json.name === "string") return String(json.name);
  } catch {
    /* ignore */
  }
  return body.slice(0, 300);
}

function handleError(method: string, path: string, status: number, body: string): never {
  throw new PayPalError(`${method} ${path}: ${parseErrorBody(body)}`, status, body);
}

export async function getJson<T>(
  path: string,
  credentials: PayPalCredentials,
  accessToken: string,
  schema?: z.ZodType<T>,
): Promise<T> {
  const url = `${apiBase(credentials)}${path}`;
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    handleError("GET", path, res.status, body);
  }
  const data = await res.json();
  if (schema) return schema.parse(data);
  return data as T;
}

export async function postForm<T>(
  path: string,
  credentials: PayPalCredentials,
  body: string,
  basicUser: string,
  basicPass: string,
  schema?: z.ZodType<T>,
): Promise<T> {
  const url = `${apiBase(credentials)}${path}`;
  const auth = Buffer.from(`${basicUser}:${basicPass}`).toString("base64");
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
      "Accept-Language": "en_US",
    },
    body,
  });
  if (!res.ok) {
    const errBody = await res.text().catch(() => "");
    handleError("POST", path, res.status, errBody);
  }
  const data = await res.json();
  if (schema) return schema.parse(data);
  return data as T;
}
