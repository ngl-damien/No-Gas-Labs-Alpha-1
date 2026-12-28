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

test('NPC controls are mounted inside the app stacking context above the world canvas', () => {
  const previous = globalThis.document;
  const app = {
    appendChild(child) { child.parentNode = this; }
  };
  const element = () => ({
    style: {},
    dataset: {},
    children: [],
    hidden: false,
    disabled: false,
    textContent: '',
    setAttribute() {},
    addEventListener() {},
    appendChild(child) { child.parentNode = this; this.children.push(child); }
  });
  globalThis.document = {
    body: { classList: { contains: () => false } },
    getElementById: id => id === 'app' ? app : null,
    createElement: element
  };
  try {
    const view = Object.create(PixelWorldView.prototype);
    Object.assign(view, {
      mapOverlayVisibility: true,
      player: { x: 0, y: 0 },
      guildNpcReadiness: []
    });

    view.createNpcControls();

    assert.equal(view.npcControlGroup.parentNode, app);
    assert.equal(view.npcControlGroup.style.position, 'absolute');
    assert.equal(view.npcControlGroup.style.zIndex, '2147483647');
    view.setNpcControlsVisible(true);
    assert.equal(view.npcControlGroup.style.pointerEvents, 'auto');
    assert.equal(view.npcControlGroup.style.zIndex, '2147483647');
    view.setNpcControlsVisible(false);
    assert.equal(view.npcControlGroup.style.pointerEvents, 'none');
  } finally {
    if (previous === undefined) delete globalThis.document;
    else globalThis.document = previous;
  }
});
