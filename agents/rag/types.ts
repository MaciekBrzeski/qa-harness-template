// Shared types for the qa-harness config files + generators.
// Every script in agents/rag/ reads these shapes from ../../qa-harness.config.ts
// and ../../areas.config.ts at runtime.

export type AuthKind = 'token-header' | 'cookie-session' | 'oauth-pkce';

export type AuthConfig = {
  kind: AuthKind;
  /** Endpoint that exchanges Basic auth → {token} for `token-header` kind. */
  tokenEndpoint?: string;
  /** Shape the Authorization header for `token-header`. Default: `Token ${t}`. */
  headerFormat?: (token: string) => string;
  username: string;
  password: string;
};

export type SelectorConfig = {
  /** Aria-label of the primary navigation button that indicates the shell is ready. */
  navigationMenuLabel: string;
  /** CSS selector for the global loading spinner (waitLoadersGone). */
  loaderSelector: string;
  /** Given an entity name, return the aria-label of its add button. */
  addButtonPattern: (entity: string) => string;
  /** Given a row index, return the aria-label of its row-action menu trigger. */
  rowActionMenuPattern: (index: number) => string;
  /** Prefixes used by the Mantine-style field helpers. Non-Mantine projects override wholesale. */
  labelConvention: {
    relatedField: string;
    textField: string;
    numberField: string;
    booleanField: string;
  };
};

export type CheckpointConfig = {
  /** Fraction of pixels allowed to drift without failing. 0.003 = 0.3%. */
  pixelDiffRatio: number;
  /** pixelmatch per-pixel threshold (0–1). */
  pixelMatchThreshold: number;
  /** Extra regex masks appended to the built-in list in helpers/checkpoint.ts. */
  extraMasks: Array<{ pattern: RegExp; replacement: string }>;
};

export type RecorderConfig = {
  /** Regex deciding which requests are logged per-test. Default: /\/api\//. */
  apiFilter: RegExp;
  /** Relative path to the Playwright storageState file. */
  storageStatePath: string;
};

export type HarnessConfig = {
  aut: {
    name: string;
    baseURL: string;
    openapiURL?: string;
    /** Path prefixes kept when filtering the OpenAPI schema (e.g. ["/api/v1/"]). */
    pathPrefixes: string[];
  };
  auth: AuthConfig;
  selectors: SelectorConfig;
  checkpoint: CheckpointConfig;
  recorder: RecorderConfig;
  /** Heuristic table: endpoint path prefix → suggested UI seed route. */
  seeds: Record<string, string>;
};

export type AreaDef = {
  slug: string;
  title: string;
  description: string;
  /** Spec filenames (just basenames) that contribute to this area. */
  uiFiles: string[];
  apiFiles: string[];
  /** Endpoint path prefixes this area is responsible for. */
  endpointPrefixes: string[];
  /** Tag keywords used to attach manual cases from test-cases/*.md. */
  manualTagKeywords: string[];
  /** Bug IDs attached to this area (filenames under docs/qa/bugs/). */
  bugIds: string[];
};
