import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('Quest Board transport-loss wait uses Playwright keyword-only arg', async () => {
  const source = await readFile(new URL('../scripts/verify-quest-board.py', import.meta.url), 'utf8');
  const journeyStart = source.indexOf('def run_commons_transport_loss_recovery');
  assert.notEqual(journeyStart, -1, 'transport-loss recovery journey must exist');

  const callStart = source.indexOf('page.wait_for_function("""expected => {', journeyStart);
  assert.notEqual(callStart, -1, 'pending-action wait must exist');
  const callEnd = source.indexOf('page.unroute(route_pattern, lose_first_commons_response)', callStart);
  assert.notEqual(callEnd, -1, 'pending-action wait must end before route cleanup');

  const call = source.slice(callStart, callEnd);
  assert.match(call, /arg\\s*=\\s*message_text/, 'Playwright expects the function argument as the keyword-only arg parameter');
  assert.doesNotMatch(call, /""",\\s*message_text\\s*,/, 'do not pass the wait argument positionally');
});
