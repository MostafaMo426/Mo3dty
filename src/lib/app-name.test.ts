// Smoke test for the single source of truth of the product name.
import { describe, expect, it } from 'vitest';
import { APP_NAME, APP_NAME_LATIN } from './app-name';

describe('app name constant', () => {
  it('is the Arabic working name', () => {
    expect(APP_NAME).toBe('مُعدتي');
  });

  it('has a latin slug form for package and file names', () => {
    expect(APP_NAME_LATIN).toMatch(/^[a-z0-9-]+$/);
  });
});
