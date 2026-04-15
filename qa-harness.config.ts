// Central qa-harness configuration. Every script under agents/rag/,
// automation/ui/, and automation/api/ reads this file to resolve project-
// specific strings: base URL, auth, selectors, masks, seeds. Swap the
// defaults below for your app, run `npx playwright test tests/_probe-selectors.spec.ts`
// to discover aria labels, then adjust `selectors.*` accordingly.

import type { HarnessConfig } from './agents/rag/types';

const config: HarnessConfig = {
  aut: {
    name: 'My App',
    baseURL: process.env.APP_URL ?? 'http://myapp.localhost',
    openapiURL: process.env.APP_OPENAPI_URL ?? 'http://myapp.localhost/api/schema/',
    // Only endpoints under these prefixes count toward UI coverage. Expand
    // or narrow to match the surface you actually own.
    pathPrefixes: ['/api/v1/'],
  },

  auth: {
    kind: 'token-header',
    tokenEndpoint: '/api/auth/token/',
    headerFormat: (t) => `Token ${t}`,
    username: process.env.APP_USER ?? 'admin',
    password: process.env.APP_PASS ?? 'changeme',
  },

  selectors: {
    // Aria-label of the shell nav button — used as a "page is ready" marker.
    navigationMenuLabel: 'navigation-menu',
    // CSS selector for the global loader spinner.
    loaderSelector: '.mantine-Loader-root',
    // Given an entity name ("user", "order"), return the aria-label of its
    // add button. Default mimics the Mantine convention action-button-add-<entity>.
    addButtonPattern: (entity: string) => `action-button-add-${entity}`,
    // Given a row index, return the row-action menu trigger aria-label.
    rowActionMenuPattern: (n: number) => `row-action-menu-${n}`,
    // Form-field aria-label prefixes. Override per field-type if your SPA
    // uses a different convention.
    labelConvention: {
      relatedField: 'related-field-',
      textField: 'text-field-',
      numberField: 'number-field-',
      booleanField: 'boolean-field-',
    },
  },

  checkpoint: {
    pixelDiffRatio: 0.003,
    pixelMatchThreshold: 0.1,
    // Project-specific text that would otherwise trigger false PNG/HTML diffs.
    // Example: if your app prints timestamped IDs like "USR-1712345678" in page
    // titles, add { pattern: /USR-\d{10,}/g, replacement: 'USR-<TS>' }.
    extraMasks: [],
  },

  recorder: {
    apiFilter: /\/api\//,
    storageStatePath: '.auth/admin.json',
  },

  seeds: {
    // Used by agents/rag/api-ui-gap.ts to suggest a UI seed route for every
    // uncovered API endpoint. Map endpoint path prefix → SPA route.
    '/api/v1/users/': '/web/users',
    '/api/v1/orders/': '/web/orders',
  },
};

export default config;
