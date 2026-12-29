#!/usr/bin/env node
// Integration test runner: starts a throwaway Postgres container,
// applies the real migrations, runs the *.integration.test.ts files
// against it, and always removes the container — nothing is left
// behind. Machines without Docker can point MO3DTY_TEST_DATABASE_URL
// at any Postgres instead (documented in the README); when neither is
// available the run skips with a notice instead of failing, so `npm
// test`-adjacent local workflows stay green. In CI the container path
// always runs.
import { spawnSync } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';

const IMAGE = 'postgres:16-alpine';
const READY_TIMEOUT_MS = 60_000;

function run(cmd, args, options = {}) {
  const result = spawnSync(cmd, args, {
    stdio: 'inherit',
    shell: false,
    ...options,
  });
  return result.status === 0;
}

function dockerAvailable() {
  return run('docker', ['info', '--format', '{{.ServerVersion}}'], {
    stdio: 'pipe',
  });
}

async function waitForPostgres(containerId) {
  const deadline = Date.now() + READY_TIMEOUT_MS;
  while (Date.now() < deadline) {
    const ok = spawnSync(
      'docker',
      ['exec', containerId, 'pg_isready', '-U', 'mo3dty', '-d', 'mo3dty'],
      { stdio: 'pipe' },
    );
    if (ok.status === 0) return true;
    await delay(1000);
  }
  return false;
}

function hostPort(containerId) {
  const out = spawnSync('docker', ['port', containerId, '5432/tcp'], {
    encoding: 'utf8',
  });
  // "127.0.0.1:49153" — take the first mapping's port.
  const match = /:(\d+)\s*$/.exec((out.stdout ?? '').trim().split('\n')[0] ?? '');
  return match ? Number(match[1]) : null;
}

async function main() {
  let databaseUrl = process.env.MO3DTY_TEST_DATABASE_URL;
  let containerId = null;

  if (!databaseUrl) {
    if (!dockerAvailable()) {
      console.log(
        'test:integration — Docker is not available and ' +
          'MO3DTY_TEST_DATABASE_URL is unset; skipping integration tests. ' +
          'Start Docker Desktop or set the variable to run them locally.',
      );
      process.exit(0);
    }
    const started = spawnSync(
      'docker',
      [
        'run', '-d', '--rm',
        '-e', 'POSTGRES_USER=mo3dty',
        '-e', 'POSTGRES_PASSWORD=mo3dty',
        '-e', 'POSTGRES_DB=mo3dty',
        '-p', '127.0.0.1::5432',
        IMAGE,
      ],
      { encoding: 'utf8' },
    );
    if (started.status !== 0) {
      console.error('test:integration — could not start the Postgres container');
      process.exit(1);
    }
    containerId = started.stdout.trim();
    // process.exit skips finally blocks — every failure path below
    // removes the container explicitly before exiting.
    const fail = (message) => {
      console.error(`test:integration — ${message}`);
      spawnSync('docker', ['rm', '-f', containerId], { stdio: 'pipe' });
      process.exit(1);
    };
    if (!(await waitForPostgres(containerId))) {
      fail('Postgres container never became ready');
    }
    const port = hostPort(containerId);
    if (!port) {
      fail('could not resolve the container port');
    }
    databaseUrl = `postgresql://mo3dty:mo3dty@127.0.0.1:${port}/mo3dty`;
    console.log(`test:integration — Postgres container ${containerId.slice(0, 12)} on :${port}`);

    // The tests run against the real migration chain, exactly like a deploy.
    const migrated = spawnSync(
      'npx',
      ['prisma', 'migrate', 'deploy'],
      { stdio: 'inherit', env: { ...process.env, DATABASE_URL: databaseUrl }, shell: process.platform === 'win32' },
    );
    if (migrated.status !== 0) {
      fail('prisma migrate deploy failed');
    }
  } else {
    console.log('test:integration — using MO3DTY_TEST_DATABASE_URL');
  }

  try {
    const vitest = spawnSync(
      'npx',
      ['vitest', 'run', '--config', 'vitest.integration.config.mts'],
      {
        stdio: 'inherit',
        env: { ...process.env, DATABASE_URL: databaseUrl },
        shell: process.platform === 'win32',
      },
    );
    process.exitCode = vitest.status ?? 1;
  } finally {
    // --rm plus this explicit rm: the container never survives the run.
    if (containerId) {
      spawnSync('docker', ['rm', '-f', containerId], { stdio: 'pipe' });
    }
  }
}

main().catch((error) => {
  console.error('test:integration —', error);
  process.exit(1);
});
