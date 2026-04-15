import { test, expect, type APIRequestContext } from '@playwright/test';
import { createAuthedContext } from '../helpers/client';

// EXAMPLE — table-driven API CRUD spec. Parameterised via a `cases[]` array
// and a `for` loop emitting one `test()` per row. This is the shape the PDF
// requirement "Demonstrate data-driven or parameterised testing where
// appropriate" asks for.
//
// Replace the `/api/v1/entity/` paths + `makeEntity` payload shape with your
// schema. Keep the `API-CRUD-<ID>` naming — the test-graph + coverage
// generators attach manual test cases by ID prefix.

type CrudCase = {
  id: string;
  title: string;
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  path: string | (() => string);
  data?: Record<string, unknown>;
  expected: number;
  assert?: (body: unknown) => void;
};

let ctx: APIRequestContext | undefined;
let createdPk: number | undefined;

test.describe.serial('API-CRUD example entity CRUD', () => {
  test.beforeAll(async () => {
    ctx = await createAuthedContext();
  });

  test.afterAll(async () => {
    if (!ctx) return;
    if (createdPk) await ctx.delete(`/api/v1/entity/${createdPk}/`).catch(() => undefined);
    await ctx.dispose();
  });

  const cases: CrudCase[] = [
    {
      id: 'API-CRUD-001',
      title: 'GET list returns 200 and array-ish shape',
      method: 'GET',
      path: '/api/v1/entity/',
      expected: 200,
      assert: (body) => {
        const list = Array.isArray(body)
          ? body
          : ((body as { results?: unknown[] }).results ?? []);
        expect(Array.isArray(list)).toBe(true);
      },
    },
    {
      id: 'API-CRUD-002',
      title: 'POST creates an entity',
      method: 'POST',
      path: '/api/v1/entity/',
      data: { name: `example-${Date.now()}` },
      expected: 201,
      assert: (body) => {
        const pk = (body as { pk?: number }).pk;
        if (typeof pk === 'number') createdPk = pk;
        expect(pk).toBeDefined();
      },
    },
    {
      id: 'API-CRUD-003',
      title: 'PATCH updates the name',
      method: 'PATCH',
      path: () => `/api/v1/entity/${createdPk}/`,
      data: { name: 'example-renamed' },
      expected: 200,
    },
    {
      id: 'API-CRUD-004',
      title: 'DELETE removes the entity',
      method: 'DELETE',
      path: () => `/api/v1/entity/${createdPk}/`,
      expected: 204,
    },
  ];

  for (const c of cases) {
    test(`${c.id} ${c.title}`, async () => {
      test.skip(
        !ctx || (typeof c.path === 'function' && !createdPk),
        'TODO: configure qa-harness.config.ts auth + base URL',
      );
      if (!ctx) throw new Error('ctx');
      const url = typeof c.path === 'function' ? c.path() : c.path;
      const res =
        c.method === 'GET'
          ? await ctx.get(url)
          : c.method === 'POST'
            ? await ctx.post(url, { data: c.data ?? {} })
            : c.method === 'PATCH'
              ? await ctx.patch(url, { data: c.data ?? {} })
              : await ctx.delete(url);
      expect(res.status()).toBe(c.expected);
      if (c.assert) c.assert(await res.json().catch(() => ({})));
    });
  }
});
