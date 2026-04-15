import { request, type APIRequestContext } from '@playwright/test';
import harnessConfig from '../../../qa-harness.config';

// Generic auth client — reads everything from qa-harness.config.ts so any
// `token-header` style API works without code changes. For `cookie-session`
// or `oauth-pkce` APIs, replace this file with your own implementation.

const BASE_URL = process.env.APP_URL ?? harnessConfig.aut.baseURL;
const USERNAME = process.env.APP_USER ?? harnessConfig.auth.username;
const PASSWORD = process.env.APP_PASS ?? harnessConfig.auth.password;
const TOKEN_ENDPOINT = harnessConfig.auth.tokenEndpoint ?? '/api/auth/token/';
const AUTH_HEADER = harnessConfig.auth.headerFormat ?? ((t: string) => `Token ${t}`);

let cachedToken: string | undefined;

export async function fetchToken(): Promise<string> {
  if (cachedToken) return cachedToken;
  if (process.env.APP_TOKEN) {
    cachedToken = process.env.APP_TOKEN;
    return cachedToken;
  }
  const basic = Buffer.from(`${USERNAME}:${PASSWORD}`).toString('base64');
  const ctx = await request.newContext({
    baseURL: BASE_URL,
    extraHTTPHeaders: {
      Authorization: `Basic ${basic}`,
      Accept: 'application/json',
    },
  });
  const response = await ctx.get(TOKEN_ENDPOINT);
  if (!response.ok()) {
    throw new Error(`token fetch failed: ${response.status()} ${await response.text()}`);
  }
  const body = (await response.json()) as { token?: string };
  if (!body.token) throw new Error(`token fetch returned no token: ${JSON.stringify(body)}`);
  await ctx.dispose();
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

export async function createAnonContext(): Promise<APIRequestContext> {
  return request.newContext({
    baseURL: BASE_URL,
    extraHTTPHeaders: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
  });
}
