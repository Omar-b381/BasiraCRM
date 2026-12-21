#!/usr/bin/env node
// Basira CRM — Omar-only Supabase provisioning tool.
// NEVER ship this file (or a PAT) inside the client application.
// The Personal Access Token is read from SUPABASE_ACCESS_TOKEN at runtime,
// is never stored, and is never printed.
import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const TRACKING_TABLE = 'public.basira_schema_migrations';

export function checksum(sql) {
  return createHash('sha256').update(sql, 'utf8').digest('hex');
}

export async function loadMigrations(dir) {
  const names = (await readdir(dir)).filter((n) => n.endsWith('.sql')).sort();
  const migrations = [];
  for (const name of names) {
    const version = name.replace(/\.sql$/, '');
    if (!/^[A-Za-z0-9_.-]+$/.test(version)) throw new Error(`Unsafe migration name: ${name}`);
    const sql = await readFile(join(dir, name), 'utf8');
    migrations.push({ version, sql, checksum: checksum(sql) });
  }
  return migrations;
}

async function runQuery(fetchImpl, projectRef, token, query) {
  const res = await fetchImpl(
    `https://api.supabase.com/v1/projects/${encodeURIComponent(projectRef)}/database/query`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ query }),
    },
  );
  const text = await res.text();
  if (!res.ok) throw new Error(`Management API query failed (${res.status}): ${text.slice(0, 500)}`);
  return text ? JSON.parse(text) : [];
}

export async function runProvision({ fetchImpl = fetch, projectRef, token, migrations, log = console.log }) {
  if (!projectRef) throw new Error('Missing --project-ref');
  if (!token) throw new Error('Missing SUPABASE_ACCESS_TOKEN environment variable');
  await runQuery(fetchImpl, projectRef, token, `
    CREATE TABLE IF NOT EXISTS ${TRACKING_TABLE} (
      version TEXT PRIMARY KEY,
      checksum TEXT NOT NULL,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    ALTER TABLE ${TRACKING_TABLE} ENABLE ROW LEVEL SECURITY;
    REVOKE ALL ON ${TRACKING_TABLE} FROM anon, authenticated;
  `);
  const appliedRows = await runQuery(
    fetchImpl, projectRef, token,
    `SELECT version, checksum FROM ${TRACKING_TABLE} ORDER BY version;`,
  );
  const applied = new Map((appliedRows ?? []).map((r) => [r.version, r.checksum]));
  const done = [];
  const skipped = [];
  for (const m of migrations) {
    if (applied.has(m.version)) {
      if (applied.get(m.version) !== m.checksum) {
        throw new Error(`Checksum mismatch for already-applied migration ${m.version}. Refusing to continue.`);
      }
      skipped.push(m.version);
      log(`skip (already applied): ${m.version}`);
      continue;
    }
    // One transaction per migration: schema change + version record land together or not at all.
    await runQuery(fetchImpl, projectRef, token, `
      BEGIN;
      ${m.sql}
      INSERT INTO ${TRACKING_TABLE} (version, checksum) VALUES ('${m.version}', '${m.checksum}');
      COMMIT;
    `);
    done.push(m.version);
    log(`applied: ${m.version}`);
  }
  return { applied: done, skipped };
}

function parseArgs(argv) {
  const args = { dryRun: false };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--project-ref') args.projectRef = argv[++i];
    else if (argv[i] === '--migrations') args.migrationsDir = argv[++i];
    else if (argv[i] === '--dry-run') args.dryRun = true;
    else throw new Error(`Unknown argument: ${argv[i]}`);
  }
  return args;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.migrationsDir) throw new Error('Missing --migrations <dir>');
  const migrations = await loadMigrations(args.migrationsDir);
  if (args.dryRun) {
    console.log('DRY RUN — no network call, no token read.');
    for (const m of migrations) console.log(`would apply if pending: ${m.version} sha256=${m.checksum.slice(0, 12)}…`);
    return;
  }
  const result = await runProvision({
    projectRef: args.projectRef,
    token: process.env.SUPABASE_ACCESS_TOKEN,
    migrations,
  });
  console.log(`Done. Applied: ${result.applied.length}, skipped: ${result.skipped.length}.`);
  console.log('Reminder: revoke the temporary PAT now (Supabase dashboard → Account → Access Tokens).');
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => { console.error(err.message); process.exit(1); });
}
