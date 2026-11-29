import { execSync } from 'node:child_process';
import { getConnectionString } from '@netlify/database';

function resolvePrismaDatabaseUrl() {
  try {
    const netlifyConn = getConnectionString();
    if (typeof netlifyConn === 'string' && netlifyConn.trim().length > 0) {
      return netlifyConn.trim();
    }
  } catch {
    // Expected when outside Netlify Database runtime; fall back to env vars.
  }

  return (
    process.env.NETLIFY_DB_URL?.trim() ||
    process.env.DATABASE_URL?.trim() ||
    ''
  );
}

const resolvedDbUrl = resolvePrismaDatabaseUrl();

if (!resolvedDbUrl) {
  console.error(
    'Database connection string missing. Set NETLIFY_DB_URL (via Netlify Database) or DATABASE_URL (for local PostgreSQL) before running Prisma migrations or seeds.'
  );
  process.exit(1);
}

const args = process.argv.slice(2).join(' ');
if (!args) {
  console.error('Usage: node scripts/run-prisma.mjs <prisma-subcommand>');
  process.exit(1);
}

execSync(`npx prisma ${args}`, {
  stdio: 'inherit',
  env: {
    ...process.env,
    DATABASE_URL: resolvedDbUrl,
  },
});
