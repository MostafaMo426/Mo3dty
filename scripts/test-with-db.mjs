#!/usr/bin/env node
// Test runner with a real database: starts a throwaway Postgres
// container, applies the committed migrations with `prisma migrate
// deploy` (the same chain a deploy runs — the schema under test is the
// migrated one, not a hand-built one), then runs vitest with
// DATABASE_URL pointed at it. The container is removed on every exit
// path — success, test failure, setup failure and SIGINT/SIGTERM — so
// nothing is left behind. Extra arguments are passed through to
// vitest, e.g. `--config vitest.integration.config.mts` for the
// integration suite. MO3DTY_TEST_DATABASE_URL points the run at an
// existing Postgres instead (must be disposable — migrations are
// applied to it); with neither Docker nor the variable the run fails
// loudly because the suite includes database-backed tests.
import { spawnSync } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';

const IMAGE = 'postgres:16-alpine';
const READY_TIMEOUT_MS = 60_000;

let containerId = null;

function dockerQuiet(args, options = {}) {
  return spawnSync('docker', args, { encoding: 'utf8', ...options });
}

function dockerAvailable() {
  return dockerQuiet(['info', '--format', '{{.ServerVersion}}']).status === 0;
}

function removeContainer() {
  if (containerId) {
    dockerQuiet(['rm', '-f', containerId]);
    containerId = null;
  }
}

function fail(message) {
  console.error(`test:db — ${message}`);
  removeContainer();
  process.exit(1);
}

// Killed runs (CI timeout, Ctrl+C) must not leak the container either.
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    removeContainer();
    process.exit(signal === 'SIGINT' ? 130 : 143);
  });
}

async function waitForPostgres(id) {
  const deadline = Date.now() + READY_TIMEOUT_MS;
  while (Date.now() < deadline) {
    const ok = dockerQuiet(
      ['exec', id, 'pg_isready', '-U', 'mo3dty', '-d', 'mo3dty'],
      { stdio: 'pipe' },
    );
    if (ok.status === 0) return true;
    await delay(1000);
  }
  return false;
}

function hostPort(id) {
  const out = dockerQuiet(['port', id, '5432/tcp']);
  const first = (out.stdout ?? '').trim().split('\n')[0] ?? '';
  const match = /:(\d+)\s*$/.exec(first);
  return match ? Number(match[1]) : null;
}

async function main() {
  const vitestArgs = process.argv.slice(2);
  let databaseUrl = process.env.MO3DTY_TEST_DATABASE_URL;

  if (!databaseUrl) {
    if (!dockerAvailable()) {
      fail(
        'Docker is not available and MO3DTY_TEST_DATABASE_URL is unset. ' +
          'The suite includes database-backed tests — start Docker ' +
          'Desktop or set the variable to a disposable Postgres.',
      );
    }
    const started = dockerQuiet(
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
    if (started.status !== 0 || !started.stdout.trim()) {
      fail('could not start the Postgres container');
    }
    containerId = started.stdout.trim();
    if (!(await waitForPostgres(containerId))) {
      fail('Postgres container never became ready');
    }
    const port = hostPort(containerId);
    if (!port) {
      fail('could not resolve the container port');
    }
    databaseUrl = `postgresql://mo3dty:mo3dty@127.0.0.1:${port}/mo3dty`;
    console.log(`test:db — Postgres container ${containerId.slice(0, 12)} on :${port}`);
  } else {
    console.log('test:db — using MO3DTY_TEST_DATABASE_URL');
  }

  // The tests always run against the real migration chain — the same
  // deploy path production uses — whether the database is the fresh
  // container or the override.
  const migrated = spawnSync(
    'npx',
    ['prisma', 'migrate', 'deploy'],
    {
      stdio: 'inherit',
      env: { ...process.env, DATABASE_URL: databaseUrl },
      shell: process.platform === 'win32',
    },
  );
  if (migrated.status !== 0) {
    fail('prisma migrate deploy failed');
  }

  try {
    const vitest = spawnSync('npx', ['vitest', 'run', ...vitestArgs], {
      stdio: 'inherit',
      env: { ...process.env, DATABASE_URL: databaseUrl },
      shell: process.platform === 'win32',
    });
    process.exitCode = vitest.status ?? 1;
  } finally {
    removeContainer();
  }
}

main().catch((error) => {
  console.error('test:db —', error);
  removeContainer();
  process.exit(1);
});
