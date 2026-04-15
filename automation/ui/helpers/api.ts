import { request, type APIRequestContext } from '@playwright/test';
import harnessConfig from '../../../qa-harness.config';

// Generic token-auth helper shared by UI spec seed code. Mirrors
// automation/api/helpers/client.ts but lives inside automation/ui/ so UI
// specs can `import { createAuthedContext } from '../helpers/api'` without
// reaching into the API workspace.

const BASE_URL = process.env.APP_URL ?? harnessConfig.aut.baseURL;
const USERNAME = process.env.APP_USER ?? harnessConfig.auth.username;
const PASSWORD = process.env.APP_PASS ?? harnessConfig.auth.password;
const TOKEN_ENDPOINT = harnessConfig.auth.tokenEndpoint ?? '/api/auth/token/';
const AUTH_HEADER = harnessConfig.auth.headerFormat ?? ((t: string) => `Token ${t}`);

let cachedToken: string | undefined;

async function fetchToken(): Promise<string> {
  if (cachedToken) return cachedToken;
  if (process.env.APP_TOKEN) {
    cachedToken = process.env.APP_TOKEN;
    return cachedToken;
  }
  const basic = Buffer.from(`${USERNAME}:${PASSWORD}`).toString('base64');
  const ctx = await request.newContext({
    baseURL: BASE_URL,
    extraHTTPHeaders: { Authorization: `Basic ${basic}`, Accept: 'application/json' },
  });
  const response = await ctx.get(TOKEN_ENDPOINT);
  if (!response.ok()) throw new Error(`token fetch failed: ${response.status()}`);
  const body = (await response.json()) as { token?: string };
  await ctx.dispose();
  if (!body.token) throw new Error('no token in response');
  cachedToken = body.token;
  return cachedToken;
}

export async function createAuthedContext(): Promise<APIRequestContext> {
  const token = await fetchToken();
  return request.newContext({
    baseURL: BASE_URL,
    extraHTTPHeaders: {
      Authorization: AUTH_HEADER(token),
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
  });
}

// TODO: replace / extend with your own entity seeders.
// Example shape — rename per your schema.
export type CreatedEntity = { pk: number; name: string };

export async function createEntity(
  ctx: APIRequestContext,
  path: string,
  overrides: Record<string, unknown> = {},
): Promise<CreatedEntity> {
  const stamp = `${Date.now().toString(36)}${Math.floor(Math.random() * 1000).toString(36)}`;
  const payload = {
    name: `QA-Entity-${stamp}`,
    ...overrides,
  };
  const response = await ctx.post(path, { data: payload });
  if (!response.ok()) {
    throw new Error(`createEntity failed: ${response.status()} ${await response.text()}`);
  }
  const body = (await response.json()) as { pk?: number; name?: string };
  if (typeof body.pk !== 'number' || !body.name) {
    throw new Error(`createEntity returned incomplete body: ${JSON.stringify(body)}`);
  }
  return { pk: body.pk, name: body.name };
}
