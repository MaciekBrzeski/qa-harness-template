import type { Page, Locator } from '@playwright/test';
import harnessConfig from '../../../qa-harness.config';

// Mantine-SPA-specific form helpers. If your project uses a different design
// system, REPLACE this file with your own — or keep the function signatures
// and rewrite the inner selectors. Label prefixes come from
// qa-harness.config.ts > selectors.labelConvention so projects that use the
// same Mantine patterns with different prefixes need only a config edit.

const CONV = harnessConfig.selectors.labelConvention;

/**
 * Fill a related-field combobox by typing a search string and picking the first
 * option that matches. Pattern: `${relatedField}${fieldName}`, e.g. `related-field-user`.
 */
export async function fillRelatedField(
  page: Page,
  fieldName: string,
  searchText: string,
): Promise<void> {
  const combo = page.getByLabel(`${CONV.relatedField}${fieldName}`).first();
  await combo.waitFor({ state: 'visible', timeout: 10_000 });
  await combo.click();
  await combo.fill(searchText);
  await page.waitForTimeout(500); // Mantine async search debounce
  // Options render with role="option" in a Mantine-Combobox popover.
  const opt = page.getByRole('option').first();
  await opt.waitFor({ state: 'visible', timeout: 5000 });
  await opt.click();
}

/**
 * Fill a text input by `${textField}${fieldName}` aria-label.
 */
export async function fillTextField(page: Page, fieldName: string, value: string): Promise<void> {
  const f = page.getByLabel(`${CONV.textField}${fieldName}`).first();
  await f.waitFor({ state: 'visible', timeout: 5000 });
  await f.fill(value);
}

/**
 * Fill a number input by `${numberField}${fieldName}` aria-label.
 */
export async function fillNumberField(
  page: Page,
  fieldName: string,
  value: number | string,
): Promise<void> {
  const f = page.getByLabel(`${CONV.numberField}${fieldName}`).first();
  await f.waitFor({ state: 'visible', timeout: 5000 });
  await f.fill(String(value));
}

/**
 * Click the canonical form submit button inside a Mantine modal.
 */
export function submitButton(page: Page): Locator {
  return page.getByRole('button', { name: 'Submit' }).first();
}
