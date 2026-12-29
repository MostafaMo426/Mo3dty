// Health report rule: database up maps to ok/up, down to unhealthy/down;
// version, commit and schemaVersion pass through untouched.
import { describe, expect, it } from 'vitest';
import { buildHealthReport } from './health';

describe('buildHealthReport', () => {
  it('reports ok when the database answers', () => {
    expect(
      buildHealthReport({
        version: '0.1.0',
        commit: 'abc',
        databaseUp: true,
        schemaVersion: '20261228021629_init',
      }),
    ).toEqual({
      status: 'ok',
      version: '0.1.0',
      commit: 'abc',
      database: 'up',
      schemaVersion: '20261228021629_init',
    });
  });

  it('reports unhealthy when the database does not answer', () => {
    const report = buildHealthReport({
      version: '0.1.0',
      commit: null,
      databaseUp: false,
      schemaVersion: null,
    });
    expect(report.status).toBe('unhealthy');
    expect(report.database).toBe('down');
    expect(report.commit).toBeNull();
    expect(report.schemaVersion).toBeNull();
  });
});
