import { z } from "zod";
import type { PayPalCredentials } from "../schemas/config";
import { postForm } from "../http";
import { TOKEN_SKEW_MS } from "../constants";

const TokenResponseSchema = z.object({
  access_token: z.string(),
  token_type: z.string(),
  expires_in: z.number(),
  scope: z.string().optional(),
});

export type TokenState = {
  accessToken: string;
  expiresAtMs: number;
};

let memory: TokenState | null = null;

export function clearTokenCache(): void {
  memory = null;
}

export async function getAccessToken(credentials: PayPalCredentials): Promise<TokenState> {
  const now = Date.now();
  if (memory && memory.expiresAtMs - TOKEN_SKEW_MS > now) {
    return memory;
  }

  const json = await postForm(
    "/v1/oauth2/token",
    credentials,
    "grant_type=client_credentials",
    credentials.clientId,
    credentials.clientSecret,
    TokenResponseSchema,
  );

  memory = {
    accessToken: json.access_token,
    expiresAtMs: now + json.expires_in * 1000,
  };
  return memory;
}

export function getCachedTokenState(): TokenState | null {
  return memory;
}
