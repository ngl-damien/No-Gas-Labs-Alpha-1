import test from 'node:test';
import assert from 'node:assert/strict';
import { GUILD_NPCS, LOCAL_NPCS, WORLD_NPCS } from '../game/pixel-world-view.mjs';
import { COLLABORATOR_ROLES } from '../game/collaborator-contracts.mjs';
import {
  ARMOR_BEARER_HANDOFF_GUIDE,
  projectArmorBearerGuideProgress,
  focusGuildCollaborator,
  focusLocalNpcWorkbench,
  resolveGuildNpcWorkbench,
  resolveGuildNpcWorkbenchDestination
} from '../game/guild-npc-workbench.mjs';

test('collaborator NPCs resolve only to their exact owning institutions', () => {
  assert.equal(GUILD_NPCS.length, 4);
  assert.deepEqual(GUILD_NPCS.map(npc => npc.roleId), COLLABORATOR_ROLES.map(role => role.id));
  assert.equal(LOCAL_NPCS.length, 4);
  assert.equal(WORLD_NPCS.length, GUILD_NPCS.length + LOCAL_NPCS.length);
  for (const npc of GUILD_NPCS) {
    assert.deepEqual(resolveGuildNpcWorkbench({
      id: npc.routeLocation,
      npcRoleId: npc.roleId
    }), {
      npcId: npc.id,
      roleId: npc.roleId,
      institutionId: npc.routeLocation,
      name: npc.name,
      npcKind: 'collaborator'
    });
  }
  assert.equal(resolveGuildNpcWorkbench({ id: 'guild_hall', npcRoleId: 'archivist' }), null);
  assert.equal(resolveGuildNpcWorkbench({ id: 'evidence_archive', npcRoleId: 'tutor' }), null);
  assert.equal(resolveGuildNpcWorkbench({ id: 'evidence_archive', npcRoleId: 'unregistered' }), null);
  assert.equal(resolveGuildNpcWorkbench({ id: 'evidence_archive' }), null);
});

test('the Contradiction Clerk resolves only to the Evidence Archive as a fixed local adversary', () => {
  const clerk = LOCAL_NPCS.find(npc => npc.roleId === 'contradiction-clerk');
  assert.ok(clerk);
  assert.deepEqual(resolveGuildNpcWorkbench({
    id: 'evidence_archive',
    npcRoleId: 'contradiction-clerk'
  }), {
    npcId: clerk.id,
    roleId: clerk.roleId,
    institutionId: 'evidence_archive',
    name: 'The Contradiction Clerk',
    npcKind: 'fixed-local'
  });
  assert.equal(resolveGuildNpcWorkbench({
    id: 'guild_hall',
    npcRoleId: 'contradiction-clerk'
  }), null);
  assert.equal(resolveGuildNpcWorkbench({
    id: 'guild_hall',
    npcRoleId: 'archivist'
  }), null);
});

test('the Source Analyst resolves only to Moonshot Field as a fixed local guide', () => {
  const analyst = LOCAL_NPCS.find(npc => npc.roleId === 'source-analyst');
  assert.ok(analyst);
  assert.deepEqual(resolveGuildNpcWorkbench({
    id: 'moonshot_field',
    npcRoleId: 'source-analyst'
  }), {
    npcId: analyst.id,
    roleId: 'source-analyst',
    institutionId: 'moonshot_field',
    name: 'The Source Analyst',
    npcKind: 'fixed-local'
  });
  assert.equal(resolveGuildNpcWorkbench({
    id: 'evidence_archive',
    npcRoleId: 'source-analyst'
  }), null);
});

test('NPC route resolution does not invoke caller-supplied accessors', () => {
  let reads = 0;
  const hostile = Object.defineProperties({}, {
    id: { enumerable: true, get() { reads += 1; return 'evidence_archive'; } },
    npcRoleId: { enumerable: true, get() { reads += 1; return 'archivist'; } }
  });
  assert.equal(resolveGuildNpcWorkbench(hostile), null);
  assert.equal(reads, 0);
});

test('role focus scrolls to and focuses only the matching collaborator card', () => {
  const calls = [];
  const card = {
    dataset: { collaboratorRole: 'tutor' },
    scrollIntoView(options) { calls.push(['scroll', options]); },
    focus(options) { calls.push(['focus', options]); }
  };
  const root = {
    querySelectorAll(selector) {
      assert.equal(selector, '[data-collaborator-role]');
      return [card];
    }
  };
  assert.equal(focusGuildCollaborator(root, 'tutor'), true);
  assert.deepEqual(calls, [
    ['scroll', { block: 'center' }],
    ['focus', { preventScroll: true }]
  ]);
  assert.equal(focusGuildCollaborator(root, 'archivist'), false);
  assert.equal(focusGuildCollaborator(root, 'unknown'), false);
});

test('local NPC focus scrolls to and focuses only the matching fixed-protocol card', () => {
  const calls = [];
  const card = {
    dataset: { localNpcRole: 'contradiction-clerk' },
    scrollIntoView(options) { calls.push(['scroll', options]); },
    focus(options) { calls.push(['focus', options]); }
  };
  const root = {
    querySelectorAll(selector) {
      assert.equal(selector, '[data-local-npc-role]');
      return [card];
    }
  };
  assert.equal(focusLocalNpcWorkbench(root, 'contradiction-clerk'), true);
  assert.deepEqual(calls, [
    ['scroll', { block: 'center' }],
    ['focus', { preventScroll: true }]
  ]);
  assert.equal(focusLocalNpcWorkbench(root, 'tutor'), false);
  assert.equal(focusLocalNpcWorkbench(root, 'unknown'), false);
});

test('Source Analyst focus scrolls to and focuses only its bounded workbench card', () => {
  const calls = [];
  const card = {
    dataset: { localNpcRole: 'source-analyst' },
    scrollIntoView(options) { calls.push(['scroll', options]); },
    focus(options) { calls.push(['focus', options]); }
  };
  const root = {
    querySelectorAll(selector) {
      assert.equal(selector, '[data-local-npc-role]');
      return [card];
    }
  };
  assert.equal(focusLocalNpcWorkbench(root, 'source-analyst'), true);
  assert.deepEqual(calls, [
    ['scroll', { block: 'center' }],
    ['focus', { preventScroll: true }]
  ]);
  assert.equal(focusLocalNpcWorkbench(root, 'contradiction-clerk'), false);
});

test('role focus fails closed when the card query or focus operation is unavailable', () => {
  assert.equal(focusGuildCollaborator(null, 'tutor'), false);
  assert.equal(focusGuildCollaborator({ querySelectorAll() { throw new Error('blocked'); } }, 'tutor'), false);
  const root = {
    querySelectorAll() {
      return [{
        dataset: { collaboratorRole: 'tutor' },
        scrollIntoView() {},
        focus() { throw new Error('not focusable'); }
      }];
    }
  };
  assert.equal(focusGuildCollaborator(root, 'tutor'), false);
});

test('local NPC focus fails closed when the card query or focus operation is unavailable', () => {
  assert.equal(focusLocalNpcWorkbench(null, 'contradiction-clerk'), false);
  assert.equal(focusLocalNpcWorkbench({ querySelectorAll() { throw new Error('blocked'); } }, 'contradiction-clerk'), false);
  const root = {
    querySelectorAll() {
      return [{
        dataset: { localNpcRole: 'contradiction-clerk' },
        scrollIntoView() {},
        focus() { throw new Error('not focusable'); }
      }];
    }
  };
  assert.equal(focusLocalNpcWorkbench(root, 'contradiction-clerk'), false);
});


test('registered NPCs resolve to their exact supported in-game workbench', () => {
  for (const npc of WORLD_NPCS) {
    const route = resolveGuildNpcWorkbenchDestination({
      id: npc.routeLocation,
      npcRoleId: npc.roleId
    });
    assert.ok(route, npc.name + ' must have a supported client destination');
    assert.equal(route.npcId, npc.id);
    assert.equal(route.roleId, npc.roleId);
    assert.equal(route.institutionId, npc.routeLocation);
    assert.equal(route.destination, npc.routeLocation);
  }

  const bearer = LOCAL_NPCS.find(npc => npc.roleId === 'armor-bearer');
  assert.deepEqual(resolveGuildNpcWorkbenchDestination({
    id: 'forge',
    npcRoleId: 'armor-bearer'
  }), {
    npcId: bearer.id,
    roleId: bearer.roleId,
    institutionId: 'forge',
    name: bearer.name,
    npcKind: 'fixed-local',
    destination: 'forge'
  });
  assert.equal(resolveGuildNpcWorkbenchDestination({
    id: 'guild_hall',
    npcRoleId: 'armor-bearer'
  }), null);
  assert.equal(resolveGuildNpcWorkbenchDestination({
    id: 'unsupported-institution',
    npcRoleId: 'armor-bearer'
  }), null);
});


test('the Armor Bearer is a fixed Forge guide for the source-bound four-step handoff', () => {
  const bearer = LOCAL_NPCS.find(npc => npc.roleId === 'armor-bearer');
  assert.ok(bearer);
  assert.deepEqual(resolveGuildNpcWorkbench({ id: 'forge', npcRoleId: 'armor-bearer' }), {
    npcId: bearer.id,
    roleId: 'armor-bearer',
    institutionId: 'forge',
    name: 'The Armor Bearer',
    npcKind: 'fixed-local'
  });
  assert.equal(bearer.authority, 'advisory-only');
  assert.equal(bearer.invokesModel, false);
  assert.equal(bearer.mayWriteCanonicalState, false);
  assert.equal(bearer.mayGrantAuthority, false);
  assert.equal(bearer.mayAwardProgress, false);
  assert.equal(bearer.mayCertifyTruthOrExecution, false);
  assert.match(bearer.objective, /forge a source-bound field item/i);
  assert.match(bearer.objective, /named recipient’s acceptance/i);
  assert.match(bearer.objective, /Refusals and failed attempts remain in Chronicle/i);
  assert.equal(resolveGuildNpcWorkbench({ id: 'guild_hall', npcRoleId: 'armor-bearer' }), null);
});


test('the Armor Bearer Forge guide exposes the four exact retained handoff steps without authority', () => {
  const guide = ARMOR_BEARER_HANDOFF_GUIDE;
  assert.ok(Object.isFrozen(guide));
  assert.ok(Object.isFrozen(guide.steps));
  assert.equal(guide.steps.length, 4);
  assert.deepEqual(guide.steps.map(step => step.title), [
    'Forge a source-bound field item',
    'Equip that exact item as bearer',
    'Offer it to the named recipient and obtain acceptance',
    'Recipient equips the transferred item'
  ]);
  assert.match(guide.steps[0].detail, /exact source-event link/);
  assert.match(guide.steps[1].detail, /earlier ownership period/);
  assert.match(guide.steps[2].detail, /designated recipient accepting that exact offer/);
  assert.match(guide.steps[2].detail, /refusals, cancellations and failed attempts remain in Chronicle/);
  assert.match(guide.steps[3].detail, /same transferred item/);
  assert.match(guide.boundary, /read-only/);
  assert.match(guide.boundary, /invokes no model/);
  assert.match(guide.boundary, /cannot forge, equip, offer, accept, transfer, award XP, certify ownership, or grant NGL authority/);
  assert.match(guide.boundary, /Actor IDs identify sessions, not distinct humans or legal title/);
});


test('Armor Bearer guide progress is projected only from a complete, ordered evidence prefix', () => {
  const partial = projectArmorBearerGuideProgress({
    id: 'founder-armor-bearer-delivery',
    target: 4,
    progress: 2,
    complete: false,
    evidenceIds: ['forge-event-1', 'equip-event-1'],
    blockedReason: 'The designated recipient must equip the transferred item.'
  });
  assert.equal(partial.available, true);
  assert.equal(partial.progress, 2);
  assert.equal(partial.blockedReason, 'The designated recipient must equip the transferred item.');
  assert.deepEqual(partial.steps.map(step => step.status), ['complete', 'complete', 'blocked', 'pending']);

  const actionable = projectArmorBearerGuideProgress({
    id: 'founder-armor-bearer-delivery',
    target: 4,
    progress: 2,
    complete: false,
    evidenceIds: ['forge-event-1', 'equip-event-1'],
    blockedReason: null
  });
  assert.equal(actionable.steps[2].status, 'next');
  assert.equal(partial.steps[0].evidenceEventId, 'forge-event-1');
  assert.equal(partial.steps[1].evidenceEventId, 'equip-event-1');
  assert.equal(partial.steps[2].evidenceEventId, null);

  const complete = projectArmorBearerGuideProgress({
    id: 'witness-armor-bearer-delivery',
    target: 4,
    progress: 4,
    complete: true,
    evidenceIds: ['forge', 'equip', 'accept', 'recipient-equip'],
    blockedReason: null
  });
  assert.equal(complete.available, true);
  assert.equal(complete.complete, true);
  assert.deepEqual(complete.steps.map(step => step.status), ['complete', 'complete', 'complete', 'complete']);
});

test('Armor Bearer guide rejects accessor-backed and revoked projection inputs without throwing', () => {
  let reads = 0;
  const accessorMilestone = {
    target: 4, progress: 1, complete: false, evidenceIds: ['forge-event']
  };
  Object.defineProperty(accessorMilestone, 'id', {
    enumerable: true,
    get() { reads += 1; return 'founder-armor-bearer-delivery'; }
  });
  const accessorEvidence = ['forge-event'];
  Object.defineProperty(accessorEvidence, '0', {
    configurable: true,
    enumerable: true,
    get() { reads += 1; return 'forge-event'; }
  });
  const evidenceAccessorMilestone = {
    id: 'founder-armor-bearer-delivery', target: 4, progress: 1,
    complete: false, evidenceIds: accessorEvidence
  };
  const revokedMilestone = Proxy.revocable({
    id: 'founder-armor-bearer-delivery', target: 4, progress: 1,
    complete: false, evidenceIds: ['forge-event']
  }, {});
  const revokedEvidence = Proxy.revocable(['forge-event'], {});
  const revokedEvidenceMilestone = {
    id: 'founder-armor-bearer-delivery', target: 4, progress: 1,
    complete: false, evidenceIds: revokedEvidence.proxy
  };
  revokedMilestone.revoke();
  revokedEvidence.revoke();

  for (const input of [
    accessorMilestone,
    evidenceAccessorMilestone,
    revokedMilestone.proxy,
    revokedEvidenceMilestone
  ]) {
    const result = projectArmorBearerGuideProgress(input);
    assert.equal(result.available, false);
    assert.equal(result.progress, null);
    assert.equal(result.steps.length, 0);
  }
  assert.equal(reads, 0, 'projection must not invoke caller-controlled getters');
});

test('Armor Bearer guide rejects non-record milestone containers before reading fields', () => {
  const arrayRecord = [];
  Object.assign(arrayRecord, {
    id: 'founder-armor-bearer-delivery',
    target: 4,
    progress: 1,
    complete: false,
    evidenceIds: ['forge-event']
  });
  const functionRecord = Object.assign(function milestone() {}, {
    id: 'founder-armor-bearer-delivery',
    target: 4,
    progress: 1,
    complete: false,
    evidenceIds: ['forge-event']
  });
  const customPrototypeRecord = Object.assign(Object.create({ inherited: true }), {
    id: 'founder-armor-bearer-delivery',
    target: 4,
    progress: 1,
    complete: false,
    evidenceIds: ['forge-event']
  });
  for (const input of [arrayRecord, functionRecord, customPrototypeRecord]) {
    const result = projectArmorBearerGuideProgress(input);
    assert.equal(result.available, false);
    assert.equal(result.progress, null);
    assert.equal(result.complete, false);
    assert.deepEqual(result.steps, []);
  }
});

test('Armor Bearer guide refuses to invent progress from malformed or mismatched evidence', () => {
  for (const milestone of [
    null,
    { id: 'founder-armor-bearer-delivery', target: 4, progress: 1, complete: false, evidenceIds: [] },
    { id: 'founder-armor-bearer-delivery', target: 4, progress: 2, complete: false, evidenceIds: ['same', 'same'] },
    { id: 'founder-armor-bearer-delivery', target: 4, progress: 4, complete: false, evidenceIds: ['a', 'b', 'c', 'd'] },
    { id: 'founder-armor-bearer-delivery', target: 3, progress: 0, complete: false, evidenceIds: [] }
  ]) {
    const projection = projectArmorBearerGuideProgress(milestone);
    assert.equal(projection.available, false);
    assert.equal(projection.progress, null);
    assert.equal(projection.steps.length, 0);
  }
});


test('Armor Bearer guide fails closed when a milestone prototype trap throws before field inspection', () => {
  let descriptorReads = 0;
  const hostile = new Proxy({
    id: 'founder-armor-bearer-delivery',
    target: 4,
    progress: 1,
    complete: false,
    evidenceIds: ['forge-event']
  }, {
    getPrototypeOf() {
      throw new Error('prototype inspection denied');
    },
    getOwnPropertyDescriptor(target, key) {
      descriptorReads += 1;
      return Reflect.getOwnPropertyDescriptor(target, key);
    }
  });

  const result = projectArmorBearerGuideProgress(hostile);
  assert.deepEqual(result, {
    available: false,
    progress: null,
    complete: false,
    blockedReason: null,
    reason: 'The retained Armor Bearer objective is not available for this character.',
    steps: []
  });
  assert.equal(descriptorReads, 0, 'field descriptors must not be inspected after prototype validation fails');
});
