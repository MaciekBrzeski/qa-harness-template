import { test, expect } from '../fixtures/auth';
import { captureCheckpoint } from '../helpers/checkpoint';

// EXAMPLE — cross-functional flow. This is the PDF-required deliverable: one
// long test that chains several domains end-to-end. For a generic app you
// probably want something like:
//   1. create the primary entity via UI
//   2. attach a child record (parameter / tag / stock)
//   3. navigate to a read-only dashboard that should now reflect step 1+2
//   4. assert the expected state via both DOM and API
//
// Replace with your own scenario. Keep the 4-step shape — it travels well to
// real flows and is easy to review in a PR.

test.describe.serial('UI-XFLOW example cross-functional flow', () => {
  test('UI-XFLOW-001 create the primary entity', async ({ page }) => {
    test.skip(true, 'TODO: replace with your real cross-functional flow');
    await page.goto('/web/entity/new');
    await page.waitForLoadState('networkidle');
    await captureCheckpoint(page, 'entity-create');
  });

  test('UI-XFLOW-002 attach a child record', async ({ page }) => {
    test.skip(true, 'TODO: replace with your real cross-functional flow');
    await page.goto('/web/entity/<pk>/children');
    await page.waitForLoadState('networkidle');
    await captureCheckpoint(page, 'child-attached');
  });

  test('UI-XFLOW-003 navigate to the dashboard that should reflect it', async ({ page }) => {
    test.skip(true, 'TODO: replace with your real cross-functional flow');
    await page.goto('/web/dashboard');
    await page.waitForLoadState('networkidle');
    await captureCheckpoint(page, 'dashboard');
    expect(true).toBe(true);
  });
});
