import assert from 'node:assert/strict';
import test from 'node:test';
import { checksum, runProvision } from './provision.mjs';

// In-memory fake of the Supabase Management API query endpoint.
// Simulates the tracking table only; no network, no live project.
function fakeApi() {
  const applied = new Map();
  const calls = [];
  const fetchImpl = async (url, opts) => {
    const { query } = JSON.parse(opts.body);
    calls.push(query);
    assert.match(url, /api\.supabase\.com\/v1\/projects\/testref\/database\/query/);
    assert.equal(opts.headers.Authorization, 'Bearer test-token');
    let body = [];
    if (query.startsWith('SELECT version')) {
      body = [...applied.entries()].map(([version, sum]) => ({ version, checksum: sum }));
    }
    const insert = query.match(/INSERT INTO public\.basira_schema_migrations \(version, checksum\) VALUES \('([^']+)', '([0-9a-f]+)'\)/);
    if (insert) applied.set(insert[1], insert[2]);
    return { ok: true, status: 200, text: async () => JSON.stringify(body) };
  };
  return { fetchImpl, applied, calls };
}

const migrations = [
  { version: '0001_base', sql: 'CREATE TABLE t1 (id int);', checksum: checksum('CREATE TABLE t1 (id int);') },
  { version: '0002_secure', sql: 'CREATE TABLE t2 (id int);', checksum: checksum('CREATE TABLE t2 (id int);') },
];

test('first run applies all, second run changes nothing', async () => {
  const api = fakeApi();
  const quiet = () => {};
  const first = await runProvision({ fetchImpl: api.fetchImpl, projectRef: 'testref', token: 'test-token', migrations, log: quiet });
  assert.deepEqual(first.applied, ['0001_base', '0002_secure']);
  assert.deepEqual(first.skipped, []);
  const second = await runProvision({ fetchImpl: api.fetchImpl, projectRef: 'testref', token: 'test-token', migrations, log: quiet });
  assert.deepEqual(second.applied, []);
  assert.deepEqual(second.skipped, ['0001_base', '0002_secure']);
});

test('changed already-applied migration aborts', async () => {
  const api = fakeApi();
  const quiet = () => {};
  await runProvision({ fetchImpl: api.fetchImpl, projectRef: 'testref', token: 'test-token', migrations, log: quiet });
  const tampered = [{ ...migrations[0], sql: 'DROP TABLE t1;', checksum: checksum('DROP TABLE t1;') }];
  await assert.rejects(
    runProvision({ fetchImpl: api.fetchImpl, projectRef: 'testref', token: 'test-token', migrations: tampered, log: quiet }),
    /Checksum mismatch/,
  );
});

test('missing token is refused before any call', async () => {
  const api = fakeApi();
  await assert.rejects(
    runProvision({ fetchImpl: api.fetchImpl, projectRef: 'testref', token: '', migrations, log: () => {} }),
    /SUPABASE_ACCESS_TOKEN/,
  );
  assert.equal(api.calls.length, 0);
});
