import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createServiceStore } from '../game/service-store.mjs';

const validate = async value => {
  if (!value || !Number.isSafeInteger(value.revision) || value.revision < 0) {
    throw new Error('invalid cross-process test store state');
  }
  return structuredClone(value);
};

function openStoreInIndependentProcess(dataDir) {
  const moduleUrl = pathToFileURL(join(process.cwd(), 'game/service-store.mjs')).href;
  const source = `
    import { createServiceStore } from ${JSON.stringify(moduleUrl)};
    const dataDir = ${JSON.stringify(dataDir)};
    const validate = async value => {
      if (!value || !Number.isSafeInteger(value.revision) || value.revision < 0) {
        throw new Error('invalid cross-process test store state');
      }
      return structuredClone(value);
    };
    try {
      const store = await createServiceStore({ dataDir, initial: { revision: 0 }, validate });
      const revision = store.value.revision;
      await store.close();
      process.stdout.write(JSON.stringify({ opened: true, revision }));
    } catch (error) {
      process.stdout.write(JSON.stringify({ opened: false, code: error.code ?? null }));
      if (error.code !== 'SERVICE_LOCKED') process.exitCode = 1;
    }
  `;
  const child = spawnSync(process.execPath, ['--input-type=module', '-e', source], {
    cwd: process.cwd(),
    encoding: 'utf8',
    timeout: 10000
  });
  assert.equal(child.error, undefined, child.error?.message);
  assert.equal(child.status, 0, child.stderr || child.stdout);
  return JSON.parse(child.stdout);
}

test('service-store writer lease excludes an independent process until durable close', { timeout: 20000 }, async t => {
  const dataDir = await mkdtemp(join(tmpdir(), 'ngl-store-cross-process-'));
  t.after(() => rm(dataDir, { recursive: true, force: true }));

  const owner = await createServiceStore({ dataDir, initial: { revision: 0 }, validate });
  await owner.commit({ revision: 1, event: 'one durable owner commit' });

  assert.deepEqual(
    openStoreInIndependentProcess(dataDir),
    { opened: false, code: 'SERVICE_LOCKED' },
    'a second OS process must not acquire a writer lease while the first process owns it'
  );

  await owner.close();

  assert.deepEqual(
    openStoreInIndependentProcess(dataDir),
    { opened: true, revision: 1 },
    'a new process may acquire the lease after close and must recover the committed revision'
  );
});
