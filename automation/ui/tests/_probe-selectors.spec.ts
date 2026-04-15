import { test, expect } from '../fixtures/auth';
import { promises as fs } from 'node:fs';
import path from 'node:path';

// _probe-selectors — discovery spec for adapting qa-harness-template to a new
// project. Walks the login + main shell, dumps every visible aria-label,
// button text, role, and placeholder into selectors-inventory.txt. Cross-
// reference the output with qa-harness.config.ts > selectors.* to adjust
// conventions to your SPA.
//
// Run: npx playwright test tests/_probe-selectors.spec.ts --headed
//
// The spec never asserts — its only job is to dump the inventory.

test('_probe-selectors main shell aria inventory', async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1500);

  const inventory = await page.evaluate(() => {
    const out: Array<{ tag: string; label: string; text: string; role: string }> = [];
    document.querySelectorAll('button, [role="button"], [role="tab"], a, input').forEach((el) => {
      const r = (el as HTMLElement).getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return;
      out.push({
        tag: el.tagName.toLowerCase(),
        label: el.getAttribute('aria-label') ?? '',
        text: (el.textContent ?? '').trim().slice(0, 60),
        role: el.getAttribute('role') ?? '',
      });
    });
    return out;
  });

  const outFile = path.resolve(__dirname, '..', '..', '..', 'selectors-inventory.txt');
  const lines: string[] = [
    `# Discovered on ${new Date().toISOString()} at ${page.url()}`,
    `# ${inventory.length} interactive elements`,
    '',
    '## aria-label | text | tag | role',
    '',
  ];
  for (const i of inventory) {
    lines.push(`${i.label.padEnd(40)} | ${i.text.padEnd(40)} | ${i.tag} | ${i.role}`);
  }
  await fs.writeFile(outFile, lines.join('\n'));
  console.log(`[probe-selectors] wrote ${outFile} (${inventory.length} items)`);
  expect(inventory.length).toBeGreaterThan(0);
});
