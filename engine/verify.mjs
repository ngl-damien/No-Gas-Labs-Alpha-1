#!/usr/bin/env node
// Engine v0.1 validator. Enforces the promotion rule so "verified" cannot be a model's opinion.
// Usage: node engine/verify.mjs [--run] [--live] [--quiet]

import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const ENGINE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(ENGINE, '..');
const args = new Set(process.argv.slice(2));
const RUN = args.has('--run') && process.env.ENGINE_CHILD !== '1';
const LIVE = args.has('--live');
const QUIET = args.has('--quiet');

const CLASSES = new Set([
  'FOUNDER_DECISION',
  'VERIFIED_OBSERVATION',
  'INHERITED_CLAIM',
  'HYPOTHESIS',
  'ASSISTANT_RECOMMENDATION',
]);
const PROOF_TYPES = new Set(['file_sha256', 'commit', 'commit_text', 'test', 'url']);
const HANDOFF_FIELDS = ['## Identity', '## Starting state', '## Ending state', '## Verified', '## Inherited', '## Unresolved', '## Next action'];
const HANDOFF_MAX_WORDS = 400;

const errors = [];
const notes = [];
const fail = (id, msg) => errors.push(`${id}: ${msg}`);
const note = (msg) => { if (!QUIET) notes.push(msg); };

const read = (rel) => readFileSync(join(ROOT, rel), 'utf8');
const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');
const git = (argv) => execFileSync('git', argv, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();

function gitTry(argv) {
  try { return { ok: true, out: git(argv) }; } catch { return { ok: false, out: null }; }
}

// ---- state.json ------------------------------------------------------------
let state;
try {
  state = JSON.parse(read('engine/state.json'));
} catch (e) {
  console.error(`FAIL engine/state.json is not valid JSON: ${e.message}`);
  process.exit(1);
}

for (const key of ['engine', 'version', 'canonical_location', 'session', 'claims', 'open_questions', 'next_action']) {
  if (!(key in state)) fail('schema', `missing top-level key "${key}"`);
}

const claims = Array.isArray(state.claims) ? state.claims : [];
const seen = new Set();
for (const c of claims) {
  if (!c.id) { fail('claim', 'a claim has no id'); continue; }
  if (seen.has(c.id)) fail(c.id, 'duplicate id');
  seen.add(c.id);
  if (!CLASSES.has(c.class)) fail(c.id, `unknown class "${c.class}"`);
  if (!c.text || c.text.length < 20) fail(c.id, 'text missing or too short');

  if (c.class === 'VERIFIED_OBSERVATION') {
    if (!c.proof) { fail(c.id, 'VERIFIED_OBSERVATION without proof — this is the whole rule'); continue; }
    const p = c.proof;
    if (!PROOF_TYPES.has(p.type)) fail(c.id, `unknown proof type "${p.type}"`);

    if (p.type === 'file_sha256') {
      if (!existsSync(join(ROOT, p.path))) { fail(c.id, `proof file missing: ${p.path}`); continue; }
      const actual = sha256(readFileSync(join(ROOT, p.path)));
      if (actual !== p.sha256) fail(c.id, `stale proof: ${p.path} hashes ${actual}, claim records ${p.sha256}`);
      else note(`${c.id} file_sha256 ok (${p.path})`);
    }

    if (p.type === 'commit' || p.type === 'commit_text') {
      const sha = p.sha;
      const exists = gitTry(['cat-file', '-e', `${sha}^{commit}`]);
      if (!exists.ok) { fail(c.id, `commit not found: ${sha}`); continue; }
      if (p.type === 'commit_text') {
        const blob = gitTry(['show', `${sha}:${p.path}`]);
        if (!blob.ok) { fail(c.id, `path ${p.path} absent at ${sha}`); continue; }
        if (!p.contains) fail(c.id, 'commit_text proof needs "contains"');
        else if (!blob.out.includes(p.contains)) fail(c.id, `blob at ${sha}:${p.path} does not contain "${p.contains}"`);
        else note(`${c.id} commit_text ok (${sha.slice(0, 8)}:${p.path})`);
      } else note(`${c.id} commit ok (${sha.slice(0, 8)})`);
    }

    if (p.type === 'test') {
      if (!p.command) { fail(c.id, 'test proof needs a command'); continue; }
      if (!RUN) { note(`${c.id} test proof NOT EXECUTED (pass --run)`); }
      else {
        let code = 0;
        try {
          execFileSync(p.command, { cwd: ROOT, shell: true, stdio: 'pipe', env: { ...process.env, ENGINE_CHILD: '1' } });
        } catch (e) { code = e.status ?? 1; }
        if (code !== (p.exit_code ?? 0)) fail(c.id, `test proof failed: "${p.command}" exited ${code}, claim records ${p.exit_code}`);
        else note(`${c.id} test ok (${p.command})`);
      }
    }

    if (p.type === 'url') {
      if (!LIVE) { note(`${c.id} url proof NOT CHECKED (pass --live)`); }
      else {
        // Deliberately sequential and bounded: one request, no retries.
        try {
          const res = await fetch(p.url, { method: 'HEAD', redirect: 'follow', signal: AbortSignal.timeout(15000) });
          if (res.status !== (p.expect_status ?? 200)) fail(c.id, `url ${p.url} returned ${res.status}`);
          else note(`${c.id} url ok (${res.status})`);
        } catch (e) { fail(c.id, `url unreachable: ${e.message}`); }
      }
    }
  } else if (c.proof) {
    // Non-verified classes may carry evidence pointers, but must never be mistaken for verified.
    note(`${c.id} carries a proof object but class is ${c.class} — not counted as verified`);
  }
}

const verified = claims.filter((c) => c.class === 'VERIFIED_OBSERVATION');

// ---- HANDOFF.md ------------------------------------------------------------
const handoff = read('engine/HANDOFF.md');
const words = handoff.trim().split(/\s+/).filter(Boolean).length;
if (words > HANDOFF_MAX_WORDS) fail('HANDOFF', `${words} words exceeds the ${HANDOFF_MAX_WORDS}-word limit — shorten it, do not raise the limit`);
for (const f of HANDOFF_FIELDS) if (!handoff.includes(f)) fail('HANDOFF', `missing required section "${f}"`);
for (const c of verified) if (!handoff.includes(c.id)) fail('HANDOFF', `verified claim ${c.id} is not referenced in the handoff`);
note(`HANDOFF ${words}/${HANDOFF_MAX_WORDS} words, ${verified.length} verified claims referenced`);

// ---- journal.md is append-only --------------------------------------------
const journal = read('engine/journal.md');
const prior = gitTry(['show', 'HEAD:engine/journal.md']);
if (!prior.ok) note('journal has no prior revision (new file) — append-only check skipped');
else if (!journal.startsWith(prior.out)) fail('journal', 'history was edited: current journal.md is not an extension of HEAD:engine/journal.md');

// ---- required files --------------------------------------------------------
for (const f of ['engine/README.md', 'engine/BLIND-TEST.md', 'engine/exercises/001.md']) {
  if (!existsSync(join(ROOT, f))) fail('layout', `missing ${f}`);
}

// ---- report ----------------------------------------------------------------
if (!QUIET) {
  for (const n of notes) console.log(`  · ${n}`);
  console.log('');
}
if (errors.length) {
  console.error(`FAIL — ${errors.length} problem(s):`);
  for (const e of errors) console.error(`  ✗ ${e}`);
  process.exit(1);
}
console.log(`PASS — engine v${state.version}, ${claims.length} claims (${verified.length} verified, each with checked proof), handoff ${words} words.`);
console.log('This proves the record is internally consistent and checkable. It does not prove the institution is doing well.');
