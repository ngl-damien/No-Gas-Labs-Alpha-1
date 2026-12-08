// Adversarial tests for the engine validator.
// A validator that cannot fail is decoration. Each case here mutates a copy of engine/ and
// asserts that verify.mjs refuses it.
//
// Run: node --test engine/verify.test.mjs

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, cpSync, writeFileSync, readFileSync, appendFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const ENGINE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(ENGINE, '..');

// A sandbox is a cheap shared clone of the real repository (so commit proofs can actually
// resolve), with the current engine/ files laid on top and committed as the seed state.
function sandbox() {
  const dir = mkdtempSync(join(tmpdir(), 'engine-test-'));
  execFileSync('git', ['clone', '-q', '--shared', ROOT, dir]);
  cpSync(ENGINE, join(dir, 'engine'), { recursive: true, force: true });
  execFileSync('git', ['add', '-A'], { cwd: dir });
  execFileSync('git', ['-c', 'user.email=t@t', '-c', 'user.name=t', 'commit', '-qm', 'seed'], { cwd: dir });
  return dir;
}

function run(dir, args = []) {
  try {
    const out = execFileSync('node', ['engine/verify.mjs', ...args], { cwd: dir, encoding: 'utf8', stdio: 'pipe' });
    return { code: 0, out };
  } catch (e) {
    return { code: e.status ?? 1, out: `${e.stdout ?? ''}${e.stderr ?? ''}` };
  }
}

const edit = (dir, rel, fn) => writeFileSync(join(dir, rel), fn(readFileSync(join(dir, rel), 'utf8')));
const editJson = (dir, fn) => edit(dir, 'engine/state.json', (s) => JSON.stringify(fn(JSON.parse(s)), null, 2) + '\n');

test('baseline copy passes', () => {
  const dir = sandbox();
  const r = run(dir);
  assert.equal(r.code, 0, r.out);
  rmSync(dir, { recursive: true, force: true });
});

test('a VERIFIED_OBSERVATION with its proof removed fails', () => {
  const dir = sandbox();
  editJson(dir, (s) => {
    delete s.claims.find((c) => c.id === 'C-001').proof;
    return s;
  });
  const r = run(dir);
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /VERIFIED_OBSERVATION without proof/);
  rmSync(dir, { recursive: true, force: true });
});

test('editing the evidence file behind a hash fails', () => {
  const dir = sandbox();
  appendFileSync(join(dir, 'engine/evidence/2026-12-07-account-snapshot.txt'), '\nrepo-total: 999\n');
  const r = run(dir);
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /stale proof/);
  rmSync(dir, { recursive: true, force: true });
});

test('an inherited claim relabelled verified without proof fails', () => {
  const dir = sandbox();
  editJson(dir, (s) => {
    const c = s.claims.find((x) => x.id === 'I-001');
    c.class = 'VERIFIED_OBSERVATION';
    delete c.proof;
    return s;
  });
  const r = run(dir);
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /I-001/);
  rmSync(dir, { recursive: true, force: true });
});

test('an invented commit reference fails', () => {
  const dir = sandbox();
  editJson(dir, (s) => {
    s.claims.find((c) => c.id === 'C-002').proof.sha = 'deadbeefdeadbeefdeadbeefdeadbeefdeadbeef';
    return s;
  });
  const r = run(dir);
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /commit not found/);
  rmSync(dir, { recursive: true, force: true });
});

test('a commit that does not contain the quoted text fails', () => {
  const dir = sandbox();
  editJson(dir, (s) => {
    s.claims.find((c) => c.id === 'C-002').proof.contains = 'G9 COMPLETE AND ACCEPTED';
    return s;
  });
  const r = run(dir);
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /does not contain/);
  rmSync(dir, { recursive: true, force: true });
});

test('a handoff over the word limit fails instead of silently passing', () => {
  const dir = sandbox();
  appendFileSync(join(dir, 'engine/HANDOFF.md'), `\n${'filler '.repeat(80)}\n`);
  const r = run(dir);
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /word limit/);
  rmSync(dir, { recursive: true, force: true });
});

test('a broken journal history is rejected', () => {
  const dir = sandbox();
  edit(dir, 'engine/journal.md', (s) => s.replace('Session 1 —', 'Session 1 (rewritten) —'));
  const r = run(dir);
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /history was edited/);
  rmSync(dir, { recursive: true, force: true });
});

test('appending to the journal is allowed', () => {
  const dir = sandbox();
  appendFileSync(join(dir, 'engine/journal.md'), '\n## 2026-12-08 — Session 2\n\nAppended entry.\n');
  const r = run(dir);
  assert.equal(r.code, 0, r.out);
  rmSync(dir, { recursive: true, force: true });
});
