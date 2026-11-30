import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { evaluateDeliveryGate } from '../scripts/verify-pr-delivery-gate.mjs';

function body(type, outcome = 'The player can inspect a retained event and challenge it from the world.') {
  return [
    '## NGL delivery type', type,
    '## Player or operator outcome', outcome,
    '## Evidence and verification', 'Automated tests exercise the changed behavior and report the exact result.',
    '## Remaining limitations', 'Physical-device acceptance is not established by hosted CI.'
  ].join('\n');
}

test('GAMEPLAY requires actual game runtime code and an automated test', () => {
  const valid = evaluateDeliveryGate({
    body: body('GAMEPLAY'),
    files: ['game/institution-view.mjs', 'test/institution-view.test.mjs']
  });
  assert.equal(valid.ok, true, valid.failures.join('\n'));

  const docsOnly = evaluateDeliveryGate({
    body: body('GAMEPLAY'),
    files: ['docs/operations/checkpoint.md', 'test/institution-view.test.mjs']
  });
  assert.equal(docsOnly.ok, false);
  assert.ok(docsOnly.failures.some(item => item.includes('game code')));
});

test('GAMEPLAY cannot pass without a regression or acceptance test', () => {
  const result = evaluateDeliveryGate({
    body: body('GAMEPLAY'),
    files: ['game/client.mjs']
  });
  assert.equal(result.ok, false);
  assert.ok(result.failures.some(item => item.includes('automated regression')));
});

test('RELIABILITY requires executable source and a test', () => {
  const valid = evaluateDeliveryGate({
    body: body('RELIABILITY', 'Operators can recover a stuck durable writer without overwriting its receipt.'),
    files: ['scripts/recover.mjs', 'test/recover.test.mjs']
  });
  assert.equal(valid.ok, true, valid.failures.join('\n'));

  const docsOnly = evaluateDeliveryGate({
    body: body('RELIABILITY'),
    files: ['docs/operations/recovery.md']
  });
  assert.equal(docsOnly.ok, false);
});

test('GOVERNANCE requires a canonical governance or GitHub control path', () => {
  const valid = evaluateDeliveryGate({
    body: body('GOVERNANCE', 'Contributors receive a required check before a proposed change can be accepted.'),
    files: ['.github/workflows/delivery-gate.yml']
  });
  assert.equal(valid.ok, true, valid.failures.join('\n'));
});

test('CHECKPOINT is limited to operations continuity records', () => {
  const valid = evaluateDeliveryGate({
    body: body('CHECKPOINT', 'The current run state and unresolved blockers are preserved for the next worker.'),
    files: ['docs/operations/LATEST_CHECKPOINT.md']
  });
  assert.equal(valid.ok, true, valid.failures.join('\n'));

  const invalid = evaluateDeliveryGate({
    body: body('CHECKPOINT'),
    files: ['game/client.mjs']
  });
  assert.equal(invalid.ok, false);
});

test('missing or placeholder PR sections fail closed', () => {
  const result = evaluateDeliveryGate({
    body: '## NGL delivery type\nGAMEPLAY\n## Player or operator outcome\nTODO',
    files: ['game/client.mjs', 'test/client.test.mjs']
  });
  assert.equal(result.ok, false);
  assert.ok(result.failures.some(item => item.includes('Evidence and verification')));
  assert.ok(result.failures.some(item => item.includes('Remaining limitations')));
});


test('pull-request workflow runs on edits and checks the actual changed-file list', async () => {
  const workflow = await readFile(new URL('../.github/workflows/ngl-pr-delivery-gate.yml', import.meta.url), 'utf8');
  assert.match(workflow, /pull_request:/);
  assert.match(workflow, /opened, reopened, synchronize, edited, ready_for_review/);
  assert.match(workflow, /pulls\.listFiles/);
  assert.match(workflow, /verify-pr-delivery-gate\.mjs/);
});

test('PR template and mandatory hosted preflight include the steering contract', async () => {
  const template = await readFile(new URL('../.github/PULL_REQUEST_TEMPLATE.md', import.meta.url), 'utf8');
  const packageJson = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
  for (const heading of ['NGL delivery type', 'Player or operator outcome', 'Evidence and verification', 'Remaining limitations']) {
    assert.ok(template.includes(heading), 'missing PR template heading: ' + heading);
  assert.match(template, /CHOOSE ONE: GAMEPLAY \\| RELIABILITY \\| GOVERNANCE \\| CHECKPOINT \\| OTHER/);
  }
  const manifest = packageJson.scripts['agent:preflight:ci'];
  for (const target of [
    'docs/operations/PR_DELIVERY_STEERING.md',
    'scripts/verify-pr-delivery-gate.mjs',
    'test/pr-delivery-gate.test.mjs',
    '.github/workflows/ngl-pr-delivery-gate.yml',
    '.github/PULL_REQUEST_TEMPLATE.md'
  ]) {
    assert.ok(manifest.includes('--path ' + target), 'missing mandatory preflight target: ' + target);
  }
});


test('trusted PR gate reads policy from the base commit rather than proposed code', async () => {
  const workflow = await readFile(new URL('../.github/workflows/ngl-trusted-pr-delivery-gate.yml', import.meta.url), 'utf8');
  assert.match(workflow, /pull_request_target:/);
  assert.match(workflow, /ref: \$\{\{ github\.event\.pull_request\.base\.sha \}\}/);
  assert.match(workflow, /verify-pr-delivery-gate\.mjs/);
  assert.match(workflow, /pulls\.listFiles/);
  const packageJson = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
  assert.ok(packageJson.scripts['agent:preflight:ci'].includes('--path .github/workflows/ngl-trusted-pr-delivery-gate.yml'));
});
