import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createGameServer } from '../game/server.mjs';

const FOUNDER_KEY = 'test-concurrent-idempotency-key-not-production';

test('simultaneous identical retries commit one canonical Commons event', { timeout: 30000 }, async t => {
  const dataDir = await mkdtemp(join(tmpdir(), 'ngl-concurrent-idempotency-'));
  const game = await createGameServer({ dataDir, founderKey: FOUNDER_KEY });
  await new Promise(resolve => game.listen(0, '127.0.0.1', resolve));
  const origin = `http://127.0.0.1:${game.address().port}`;
  t.after(async () => {
    await game.closeGame();
    await rm(dataDir, { recursive: true, force: true });
  });

  const initial = await fetch(origin + '/api/state');
  assert.equal(initial.status, 200);
  const cookie = initial.headers.get('set-cookie')?.split(';')[0];
  assert.ok(cookie, 'the test client must retain its own session cookie');

  const payload = {
    type: 'post-message',
    text: 'Two simultaneous deliveries of one mobile action must become one retained Commons event.',
    requestId: 'concurrent-identical-request-001'
  };
  const send = () => fetch(origin + '/api/action', {
    method: 'POST',
    headers: {
      cookie,
      origin,
      'content-type': 'application/json'
    },
    body: JSON.stringify(payload)
  }).then(async response => ({ status: response.status, body: await response.json() }));

  const [first, second] = await Promise.all([send(), send()]);
  assert.equal(first.status, 200, JSON.stringify(first.body));
  assert.equal(second.status, 200, JSON.stringify(second.body));
  assert.equal(first.body.result.messageId, second.body.result.messageId);
  assert.equal(first.body.world.revision, second.body.world.revision);
  assert.equal(first.body.idempotentReplay || second.body.idempotentReplay, true,
    'one concurrent delivery must be recognized as a replay');

  const state = await fetch(origin + '/api/state', { headers: { cookie } });
  assert.equal(state.status, 200);
  const { world } = await state.json();
  const matching = world.events.filter(event => event.requestId === payload.requestId);
  assert.equal(matching.length, 1, 'one request identity must retain exactly one canonical event');
  assert.equal(matching[0].messageId, first.body.result.messageId);
  assert.equal(world.revision, first.body.world.revision);
  assert.equal(world.xp, first.body.world.xp,
    'concurrent replay and Commons communication must not create progression XP');
});
