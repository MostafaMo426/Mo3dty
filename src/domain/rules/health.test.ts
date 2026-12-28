// Health report rule: database up maps to ok/up, down to unhealthy/down;
// version and commit pass through untouched.
import { describe, expect, it } from 'vitest';
import { buildHealthReport } from './health';

describe('buildHealthReport', () => {
  it('reports ok when the database answers', () => {
    expect(
      buildHealthReport({ version: '0.1.0', commit: 'abc', databaseUp: true }),
    ).toEqual({ status: 'ok', version: '0.1.0', commit: 'abc', database: 'up' });
  });

  it('reports unhealthy when the database does not answer', () => {
    const report = buildHealthReport({
      version: '0.1.0',
      commit: null,
      databaseUp: false,
    });
    expect(report.status).toBe('unhealthy');
    expect(report.database).toBe('down');
    expect(report.commit).toBeNull();
  });
});
