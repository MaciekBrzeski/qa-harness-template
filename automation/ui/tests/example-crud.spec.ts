import { test, expect } from '../fixtures/auth';
import type { APIRequestContext } from '@playwright/test';
import { captureCheckpoint } from '../helpers/checkpoint';
// import { fillRelatedField, fillTextField, submitButton } from '../helpers/mantine';
// import { waitForShell, waitLoadersGone } from '../paths/primitives';

// EXAMPLE — primary-entity CRUD flow. Rename, rewrite, and adapt to your SPA.
// Steps:
//   1. beforeAll creates a seed entity via API so UI tests start from a known state
//   2. UI-CRUD-001 navigates to the panel + asserts the add button is visible
//   3. UI-CRUD-002 creates an entity via the add modal + captures POST
//   4. UI-CRUD-003 deletes the entity via the row-action-menu
//   5. afterAll cleans up any leftover entities
//
// Replace `entity` / `/web/entity` / `/api/v1/entity` with your project names.

let api: APIRequestContext | undefined;
let seededPk: number | undefined;

test.describe.serial('UI-CRUD example entity CRUD flow', () => {
  test.beforeAll(async () => {
    // TODO: import createAuthedContext from '../helpers/api' and seed data.
    // api = await createAuthedContext();
    // const res = await api.post('/api/v1/entity/', { data: { name: 'seed' } });
    // seededPk = ((await res.json()) as { pk: number }).pk;
  });

  test.afterAll(async () => {
    // if (api && seededPk) await api.delete(`/api/v1/entity/${seededPk}/`);
    // if (api) await api.dispose();
  });

  test('UI-CRUD-001 navigate to the entity panel', async ({ page }) => {
    test.skip(!api, 'TODO: wire up api in beforeAll');
    await page.goto('/web/entity');
    await page.waitForLoadState('networkidle');
    // await waitForShell(page);
    // await expect(page.getByLabel('action-button-add-entity')).toBeVisible();
    await captureCheckpoint(page, 'entity-panel-loaded');
  });

  test('UI-CRUD-002 create a new entity via the add modal', async ({ page }) => {
    test.skip(!api, 'TODO: wire up api in beforeAll');
    await page.goto('/web/entity');
    await page.waitForLoadState('networkidle');
    // await page.getByLabel('action-button-add-entity').click();
    // await fillTextField(page, 'name', 'UI-CRUD-example');
    // const [response] = await Promise.all([
    //   page.waitForResponse(
    //     (r) => /\/api\/v1\/entity\/$/.test(r.url()) && r.request().method() === 'POST',
    //     { timeout: 10_000 },
    //   ),
    //   submitButton(page).click(),
    // ]);
    // expect([200, 201]).toContain(response.status());
    await captureCheckpoint(page, 'after-create');
  });

  test('UI-CRUD-003 delete the entity via row-action menu', async ({ page }) => {
    test.skip(!api, 'TODO: wire up api in beforeAll');
    await page.goto('/web/entity');
    await page.waitForLoadState('networkidle');
    // await page.getByLabel('row-action-menu-0').first().click();
    // await page.getByRole('menuitem', { name: 'Delete', exact: true }).first().click();
    // const dialog = page.getByRole('dialog');
    // const confirm = dialog.getByRole('button', { name: 'Delete', exact: true }).first();
    // const [response] = await Promise.all([
    //   page.waitForResponse(
    //     (r) => r.request().method() === 'DELETE' && /\/api\/v1\/entity\/\d+\/?$/.test(r.url()),
    //   ),
    //   confirm.click(),
    // ]);
    // expect([200, 204]).toContain(response.status());
    await captureCheckpoint(page, 'after-delete');
  });
});
