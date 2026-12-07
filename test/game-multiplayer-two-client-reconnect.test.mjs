import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createGameServer } from '../game/server.mjs';

const FOUNDER_KEY = 'test-two-client-reconnect-key-not-production';

function makeClient(origin) {
  let cookie = '';
  return {
    get cookie() { return cookie; },
    setOrigin(next) { origin = next; },
    async request(path, payload) {
      const headers = cookie ? { cookie } : {};
      if (payload !== undefined) {
        headers.origin = origin;
        headers['content-type'] = 'application/json';
      }
      const response = await fetch(origin + path, {
        method: payload === undefined ? 'GET' : 'POST',
        headers,
        ...(payload === undefined ? {} : { body: JSON.stringify(payload) })
      });
      const setCookie = response.headers.get('set-cookie');
      if (setCookie) cookie = setCookie.split(';')[0];
      return { response, body: await response.json() };
    },
    async sendAndDiscard(path, payload) {
      const headers = { origin, 'content-type': 'application/json' };
      if (cookie) headers.cookie = cookie;
      const response = await fetch(origin + path, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload)
      });
      const setCookie = response.headers.get('set-cookie');
      if (setCookie) cookie = setCookie.split(';')[0];
      const status = response.status;
      await response.body?.cancel();
      return { status };
    },
    async stream() {
      const controller = new AbortController();
      const response = await fetch(origin + '/api/events', {
        headers: { cookie },
        signal: controller.signal
      });
      assert.equal(response.status, 200);
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let pending = '';
      return {
        close() { controller.abort(); },
        async next(expectedType) {
          for (;;) {
            const boundary = pending.indexOf('\\n\\n');
            if (boundary >= 0) {
              const block = pending.slice(0, boundary);
              pending = pending.slice(boundary + 2);
              const type = /^event: (.+)$/m.exec(block)?.[1];
              const data = /^data: (.+)$/m.exec(block)?.[1];
              if (data && (!expectedType || type === expectedType)) return JSON.parse(data);
              continue;
            }
            const chunk = await reader.read();
            if (chunk.done) throw new Error('Reconnected event stream ended before the expected event.');
            pending += decoder.decode(chunk.value, { stream: true });
          }
        }
      };
    }
  };
}

function playerById(presence, actorId) {
  return presence.find(player => player.actorId === actorId);
}

test('two independent players reconnect after server restart and reconcile one shared world', { timeout: 30000 }, async t => {
  const dataDir = await mkdtemp(join(tmpdir(), 'ngl-two-client-reconnect-'));
  let game = await createGameServer({ dataDir, founderKey: FOUNDER_KEY });
  await new Promise(resolve => game.listen(0, '127.0.0.1', resolve));
  let origin = `http://127.0.0.1:${game.address().port}`;
  const first = makeClient(origin);
  const second = makeClient(origin);
  let firstStream, secondStream;
  t.after(async () => {
    firstStream?.close();
    secondStream?.close();
    await game.closeGame();
    await rm(dataDir, { recursive: true, force: true });
  });

  const [firstBefore, secondBefore] = await Promise.all([
    first.request('/api/state'),
    second.request('/api/state')
  ]);
  assert.equal(firstBefore.response.status, 200);
  assert.equal(secondBefore.response.status, 200);
  assert.equal(firstBefore.body.viewer.role, 'witness');
  assert.equal(secondBefore.body.viewer.role, 'witness');
  assert.notEqual(first.cookie, second.cookie);
  assert.notEqual(firstBefore.body.viewer.id, secondBefore.body.viewer.id);
  assert.equal(firstBefore.body.world.revision, secondBefore.body.world.revision);

  const lostPayload = {
    type: 'post-message',
    text: 'A shared-world action survives a response lost during a server restart.',
    requestId: 'two-client-restart-lost-response-001'
  };
  const lost = await second.sendAndDiscard('/api/action', lostPayload);
  assert.equal(lost.status, 200);
  const committed = await first.request('/api/state');
  assert.equal(committed.response.status, 200);
  const committedEvent = committed.body.world.events.find(event => event.requestId === lostPayload.requestId);
  assert.ok(committedEvent);
  assert.equal(committedEvent.actor.id, secondBefore.body.viewer.id);
  assert.equal(committed.body.world.events.filter(event => event.requestId === lostPayload.requestId).length, 1);
  const committedIds = committed.body.world.events.map(event => event.id);
  const committedRevision = committed.body.world.revision;
  const committedXp = committed.body.world.xp;
  const committedMessageId = committedEvent.messageId;

  await game.closeGame();
  game = await createGameServer({ dataDir, founderKey: FOUNDER_KEY });
  await new Promise(resolve => game.listen(0, '127.0.0.1', resolve));
  origin = `http://127.0.0.1:${game.address().port}`;
  first.setOrigin(origin);
  second.setOrigin(origin);

  const [firstAfter, secondAfter] = await Promise.all([
    first.request('/api/state'),
    second.request('/api/state')
  ]);
  for (const restored of [firstAfter, secondAfter]) {
    assert.equal(restored.response.status, 200);
    assert.equal(restored.body.world.revision, committedRevision);
    assert.deepEqual(restored.body.world.events.map(event => event.id), committedIds);
    assert.equal(restored.body.world.xp, committedXp);
  }
  assert.equal(firstAfter.body.viewer.id, firstBefore.body.viewer.id,
    'first session must retain its original actor identity');
  assert.equal(secondAfter.body.viewer.id, secondBefore.body.viewer.id,
    'second session must retain its original actor identity');
  assert.notEqual(firstAfter.body.viewer.id, secondAfter.body.viewer.id);

  firstStream = await first.stream();
  assert.equal((await firstStream.next('world')).viewer.id, firstBefore.body.viewer.id);
  const firstInitialPresence = await firstStream.next('presence');
  assert.ok(playerById(firstInitialPresence, firstBefore.body.viewer.id));
  assert.equal(playerById(firstInitialPresence, secondBefore.body.viewer.id), undefined);

  secondStream = await second.stream();
  assert.equal((await secondStream.next('world')).viewer.id, secondBefore.body.viewer.id);
  const firstSharedPresence = await firstStream.next('presence');
  const secondSharedPresence = await secondStream.next('presence');
  for (const presence of [firstSharedPresence, secondSharedPresence]) {
    assert.equal(presence.length, 2);
    assert.ok(playerById(presence, firstBefore.body.viewer.id));
    assert.ok(playerById(presence, secondBefore.body.viewer.id));
  }

  const replay = await second.request('/api/action', lostPayload);
  assert.equal(replay.response.status, 200, JSON.stringify(replay.body));
  assert.equal(replay.body.idempotentReplay, true);
  assert.equal(replay.body.result.messageId, committedMessageId);
  assert.equal(replay.body.world.revision, committedRevision);
  assert.deepEqual(replay.body.world.events.map(event => event.id), committedIds);
  assert.equal(replay.body.world.xp, committedXp);

  const nextPayload = {
    type: 'post-message',
    text: 'Both reconnected players observe the same subsequent canonical Commons event.',
    requestId: 'two-client-restart-shared-event-002'
  };
  const next = await first.request('/api/action', nextPayload);
  assert.equal(next.response.status, 200, JSON.stringify(next.body));
  const firstWorld = await firstStream.next('world');
  const secondWorld = await secondStream.next('world');
  const eventAtFirst = firstWorld.world.events.find(event => event.requestId === nextPayload.requestId);
  const eventAtSecond = secondWorld.world.events.find(event => event.requestId === nextPayload.requestId);
  assert.ok(eventAtFirst);
  assert.equal(eventAtSecond?.id, eventAtFirst.id);
  assert.equal(eventAtFirst.actor.id, firstBefore.body.viewer.id);
  assert.equal(firstWorld.world.revision, secondWorld.world.revision);
  assert.equal(firstWorld.world.xp, committedXp,
    'reconnection, presence and Commons communication do not award progression XP');
  assert.equal(secondWorld.world.xp, committedXp);
  assert.equal(firstWorld.world.events.filter(event => event.requestId === lostPayload.requestId).length, 1);
  assert.equal(firstWorld.world.events.filter(event => event.requestId === nextPayload.requestId).length, 1);
});
