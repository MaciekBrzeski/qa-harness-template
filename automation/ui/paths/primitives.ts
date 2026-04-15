import type { Page, Locator, Response } from '@playwright/test';
import harnessConfig from '../../../qa-harness.config';

/**
 * UI path primitives — generic navigation + interaction building blocks.
 *
 * The full primitives library in the reference implementation had ~35 entries
 * spanning entity-specific `gotoPartDetail`, `openPartActionsMenu`, etc. Those
 * were 60% project-coupled and have been stripped from this template. Keep
 * primitives tiny and compose them in your own spec files — add to this file
 * only when a step appears in 2+ specs verbatim.
 *
 * Each primitive ends in a known stable state so the next primitive can
 * assume preconditions instead of re-probing the page.
 */

const NAV_TIMEOUT = 10_000;
const INTERACTION_TIMEOUT = 10_000;
const SETTLE_MS = 800;

/** Wait for the authenticated shell nav to be visible. Baseline for every authed flow. */
export async function waitForShell(page: Page): Promise<void> {
  await page
    .getByLabel(harnessConfig.selectors.navigationMenuLabel)
    .waitFor({ state: 'visible', timeout: NAV_TIMEOUT });
}

/** Wait for every visible loading spinner to disappear. */
export async function waitLoadersGone(page: Page, timeout = 8000): Promise<void> {
  const sel = harnessConfig.selectors.loaderSelector;
  await page
    .waitForFunction(
      (selector) => {
        const loaders = Array.from(document.querySelectorAll(selector as string));
        return loaders.every((el) => {
          const st = window.getComputedStyle(el as HTMLElement);
          return st.display === 'none' || st.visibility === 'hidden';
        });
      },
      sel,
      { timeout },
    )
    .catch(() => undefined);
}

// ── Dialog / modal primitives ────────────────────────────────────────────

/**
 * Submit a Mantine-style modal form and wait for a specific API response to land.
 * Use for the common pattern: click "Submit" → POST /api/foo/ lands → dialog closes.
 */
export async function submitAndWaitForResponse(
  page: Page,
  matcher: (res: Response) => boolean,
): Promise<Response> {
  const submit = page.getByRole('button', { name: 'Submit', exact: true }).first();
  const [response] = await Promise.all([
    page.waitForResponse(matcher, { timeout: INTERACTION_TIMEOUT }),
    submit.click(),
  ]);
  await page.waitForTimeout(SETTLE_MS);
  return response;
}

/**
 * Confirm a destructive dialog (delete, bulk-delete). Scopes the confirm button
 * to the open dialog so it does not match the trigger icon on the row behind.
 */
export async function confirmDialog(page: Page, action: 'Submit' | 'Delete' | 'OK' = 'Submit'): Promise<Locator> {
  const dialog = page.getByRole('dialog');
  await dialog.waitFor({ state: 'visible', timeout: 5000 });
  return dialog
    .getByRole('button', { name: action, exact: true })
    .or(dialog.getByRole('button', { name: /submit|ok|delete|confirm/i }))
    .first();
}
