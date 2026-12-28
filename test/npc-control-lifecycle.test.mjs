import test from 'node:test';
import assert from 'node:assert/strict';
import { PixelWorldView } from '../game/pixel-world-view.mjs';

function withDocument(callback) {
  const previous = globalThis.document;
  globalThis.document = {
    body: { classList: { contains: () => false } }
  };
  try { callback(); }
  finally {
    if (previous === undefined) delete globalThis.document;
    else globalThis.document = previous;
  }
}

test('an in-range NPC Talk dismisses and blurs the floating control tray', () => {
  withDocument(() => {
    const events = [];
    const view = Object.create(PixelWorldView.prototype);
    Object.assign(view, {
      playUiVisible: () => true,
      nearest: () => ({ type: 'npc', roleId: 'contradiction-clerk', distance: 20, interactionRadius: 100 }),
      interact: () => events.push('talk'),
      setNpcControlsVisible: visible => events.push('tray:' + visible),
      npcControlButtons: new Map([
        ['contradiction-clerk', { blur: () => events.push('blur') }]
      ])
    });

    view.handleNpcAction('contradiction-clerk');

    assert.deepEqual(events, ['talk', 'tray:false', 'blur']);
  });
});

test('an out-of-range NPC Approach preserves the tray for the separate Talk action', () => {
  withDocument(() => {
    const events = [];
    const view = Object.create(PixelWorldView.prototype);
    Object.assign(view, {
      playUiVisible: () => true,
      nearest: () => ({ type: 'npc', roleId: 'contradiction-clerk', distance: 250, interactionRadius: 100 }),
      goTo: () => events.push('approach'),
      interact: () => events.push('talk'),
      setNpcControlsVisible: visible => events.push('tray:' + visible),
      npcControlButtons: new Map([
        ['contradiction-clerk', { blur: () => events.push('blur') }]
      ])
    });

    view.handleNpcAction('contradiction-clerk');

    assert.deepEqual(events, ['approach']);
  });
});
