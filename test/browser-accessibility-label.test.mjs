import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const browserVerifier = readFileSync(
  new URL('../scripts/verify-browser.py', import.meta.url),
  'utf8',
);

test('Browser acceptance expects the Source Observatory label punctuation', () => {
  assert.match(
    browserVerifier,
    /'0 pending author responses, and 0 retained records requiring review'/,
  );
  assert.doesNotMatch(
    browserVerifier,
    /'0 pending author responses and 0 retained records requiring review'/,
  );
});
