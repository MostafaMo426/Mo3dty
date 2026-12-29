// Vercel build entrypoint: applies pending Prisma migrations, then runs
// `next build`. Vercel has no pre-deploy command, so the migration runs
// here as the first step of the production build.
//
// The guard matters: only VERCEL_ENV=production migrates. Preview
// deployments (every pull request) must never alter a database —
// they would otherwise run `migrate deploy` against whatever
// DATABASE_URL their scope holds.
//
// Staging is its own Vercel project whose Production scope points at
// the staging Railway database, so staging deploys run with
// VERCEL_ENV=production and do migrate — against staging only. Preview
// deployments in either project stay migration-free.
//
// A missing DATABASE_URL on production fails the build loudly: the
// deploy stops before any broken version takes traffic.
import { spawnSync } from 'node:child_process';

const isVercelProduction = process.env.VERCEL_ENV === 'production';

// .cmd shims cannot be spawned without a shell on Windows (Node >=18.20
// security fix); the arguments here are fixed strings with no spaces, so
// shell mode is safe. On Linux (Vercel) npx runs directly.
const npx = 'npx';

function run(command, args) {
  const result = spawnSync(command, args, {
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  if (result.error) {
    console.error(`vercel-build: failed to start ${command}: ${result.error.message}`);
    process.exit(1);
  }
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

if (isVercelProduction) {
  if (!process.env.DATABASE_URL) {
    console.error('vercel-build: DATABASE_URL is not set — cannot migrate the production database.');
    process.exit(1);
  }
  console.log('vercel-build: VERCEL_ENV=production — applying Prisma migrations before build.');
  run(npx, ['prisma', 'migrate', 'deploy']);
} else {
  const env = process.env.VERCEL_ENV ?? 'local';
  console.log(`vercel-build: ${env} build — skipping migrations (production only).`);
}

run(npx, ['next', 'build']);
