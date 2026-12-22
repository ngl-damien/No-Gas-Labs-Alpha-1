/**
 * Fixed, read-only player guidance for the source-bound Armor Bearer chain.
 * These labels describe the validated event sequence; they do not perform it.
 */
export const ARMOR_BEARER_HANDOFF_GUIDE = Object.freeze({
  title: 'THE ARMOR BEARER · FOUR-STEP HANDOFF',
  introduction: 'Carry one source-bound field item through the same four retained actions. The guide explains the sequence; players perform every action themselves.',
  steps: Object.freeze([
    Object.freeze({
      title: 'Forge a source-bound field item',
      detail: 'Choose an earlier retained activity as the source. The forged item must keep its exact source-event link.'
    }),
    Object.freeze({
      title: 'Equip that exact item as bearer',
      detail: 'Equip the same item while you own it. An equip from an earlier ownership period cannot satisfy a later handoff.'
    }),
    Object.freeze({
      title: 'Offer it to the named recipient and obtain acceptance',
      detail: 'Offer that exact item to one named session actor. Only the designated recipient accepting that exact offer records the transfer; refusals, cancellations and failed attempts remain in Chronicle and do not count.'
    }),
    Object.freeze({
      title: 'Recipient equips the transferred item',
      detail: 'After acceptance, the designated recipient must equip the same transferred item. The bearer cannot perform this step for them.'
    })
  ]),
  boundary: 'Talking to this guide is read-only. It invokes no model and cannot forge, equip, offer, accept, transfer, award XP, certify ownership, or grant NGL authority. Actor IDs identify sessions, not distinct humans or legal title; source provenance is not proof of truth.'
});

/**
 * Convert the existing quest-trail projection into a display-only four-step guide.
 * Missing or inconsistent evidence stays unavailable; it is never guessed as zero.
 */
function readOwnData(object, key) {
  try {
    const descriptor = Object.getOwnPropertyDescriptor(object, key);
    return descriptor && Object.hasOwn(descriptor, 'value')
      ? { available: true, value: descriptor.value }
      : { available: false, value: undefined };
  } catch {
    return { available: false, value: undefined };
  }
}

function snapshotGuideMilestone(milestone) {
  if (!milestone || typeof milestone !== 'object') return null;
  try {
    if (Array.isArray(milestone)) return null;
    const prototype = Object.getPrototypeOf(milestone);
    if (prototype !== Object.prototype && prototype !== null) return null;
  } catch {
    return null;
  }
  const id = readOwnData(milestone, 'id');
  const target = readOwnData(milestone, 'target');
  const progress = readOwnData(milestone, 'progress');
  const complete = readOwnData(milestone, 'complete');
  const evidence = readOwnData(milestone, 'evidenceIds');
  const blocked = readOwnData(milestone, 'blockedReason');
  if (![id, target, progress, complete, evidence].every(item => item.available) ||
      (blocked.available === false && (() => {
        try { return Object.hasOwn(milestone, 'blockedReason'); } catch { return true; }
      })())) return null;
  let length;
  try {
    if (!Array.isArray(evidence.value)) return null;
    const descriptor = Object.getOwnPropertyDescriptor(evidence.value, 'length');
    if (!descriptor || !Object.hasOwn(descriptor, 'value')) return null;
    length = descriptor.value;
  } catch {
    return null;
  }
  if (!Number.isSafeInteger(length) || length < 0 || length > 4) return null;
  const evidenceIds = [];
  for (let index = 0; index < length; index += 1) {
    const entry = readOwnData(evidence.value, String(index));
    if (!entry.available) return null;
    evidenceIds.push(entry.value);
  }
  return {
    id: id.value,
    target: target.value,
    progress: progress.value,
    complete: complete.value,
    evidenceIds,
    blockedReason: blocked.available ? blocked.value : null
  };
}

export function projectArmorBearerGuideProgress(milestone) {
  const unavailable = reason => Object.freeze({
    available: false, progress: null, complete: false, blockedReason: null, reason,
    steps: Object.freeze([])
  });
  const snapshot = snapshotGuideMilestone(milestone);
  if (!snapshot || !['founder-armor-bearer-delivery', 'witness-armor-bearer-delivery'].includes(snapshot.id)) {
    return unavailable('The retained Armor Bearer objective is not available for this character.');
  }
  milestone = snapshot;
  const evidenceIds = milestone.evidenceIds;
  if (milestone.target !== 4 || !Number.isSafeInteger(milestone.progress) ||
      milestone.progress < 0 || milestone.progress > 4 || !Array.isArray(evidenceIds) ||
      evidenceIds.length !== milestone.progress ||
      evidenceIds.some(id => typeof id !== 'string' || !id.trim()) ||
      new Set(evidenceIds).size !== evidenceIds.length ||
      milestone.complete !== (milestone.progress === 4)) {
    return unavailable('Retained Armor Bearer evidence is incomplete or inconsistent; inspect the Chronicle before proceeding.');
  }
  const blockedReason = typeof milestone.blockedReason === 'string' && milestone.blockedReason.trim()
    ? milestone.blockedReason.trim() : null;
  return Object.freeze({
    available: true, progress: milestone.progress, complete: milestone.complete,
    blockedReason, reason: null,
    steps: Object.freeze(ARMOR_BEARER_HANDOFF_GUIDE.steps.map((step, index) => Object.freeze({
      ...step,
      status: index < milestone.progress ? 'complete'
        : index === milestone.progress ? blockedReason ? 'blocked' : 'next' : 'pending',
      evidenceEventId: evidenceIds[index] || null
    })))
  });
}

import { GUILD_NPCS, LOCAL_NPCS, WORLD_NPCS } from './pixel-world-view.mjs';

function ownDataValue(object, key) {
  if (!object || (typeof object !== 'object' && typeof object !== 'function')) return undefined;
  try {
    const descriptor = Object.getOwnPropertyDescriptor(object, key);
    return descriptor && Object.hasOwn(descriptor, 'value') ? descriptor.value : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Resolve a world NPC interaction to its exact owning institution.
 * Caller-supplied role labels are never trusted without matching the fixed world catalogue.
 */
export function resolveGuildNpcWorkbench(interaction) {
  const roleId = ownDataValue(interaction, 'npcRoleId');
  const institutionId = ownDataValue(interaction, 'id');
  if (typeof roleId !== 'string' || typeof institutionId !== 'string') return null;
  const matches = WORLD_NPCS.filter(npc => npc.roleId === roleId);
  if (matches.length !== 1 || matches[0].routeLocation !== institutionId) return null;
  const npc = matches[0];
  return Object.freeze({
    npcId: npc.id,
    roleId: npc.roleId,
    institutionId: npc.routeLocation,
    name: npc.name,
    npcKind: npc.npcKind
  });
}

/**
 * Resolve a validated NPC to a client workbench that actually exists.
 * The destination is derived from the fixed world catalogue, never caller text.
 */
const SUPPORTED_NPC_WORKBENCH_DESTINATIONS = new Set([
  'combat_yard', 'moonshot_field', 'forge', 'evidence_archive', 'academy', 'guild_hall'
]);
export function resolveGuildNpcWorkbenchDestination(interaction) {
  const workbench = resolveGuildNpcWorkbench(interaction);
  if (!workbench || !SUPPORTED_NPC_WORKBENCH_DESTINATIONS.has(workbench.institutionId)) return null;
  return Object.freeze({ ...workbench, destination: workbench.institutionId });
}

/**
 * Focus one exact role card after its owning institution has rendered it.
 * This is navigation only: it does not invoke a collaborator or mutate the world.
 */
export function focusGuildCollaborator(root, roleId) {
  if (typeof roleId !== 'string' || !GUILD_NPCS.some(npc => npc.roleId === roleId)) return false;
  let cards;
  try {
    cards = root?.querySelectorAll?.('[data-collaborator-role]');
  } catch {
    return false;
  }
  if (!cards) return false;
  let card = null;
  try {
    for (const candidate of cards) {
      if (candidate?.dataset?.collaboratorRole === roleId) {
        card = candidate;
        break;
      }
    }
  } catch {
    return false;
  }
  if (!card || typeof card.focus !== 'function') return false;
  try {
    if (typeof card.scrollIntoView === 'function') card.scrollIntoView({ block: 'center' });
    card.focus({ preventScroll: true });
    return true;
  } catch {
    return false;
  }
}

/**
 * Focus a fixed local protocol NPC card after its owning institution has rendered.
 * This is navigation only; it does not invoke the protocol or append a report.
 */
export function focusLocalNpcWorkbench(root, roleId) {
  if (typeof roleId !== 'string' || !LOCAL_NPCS.some(npc => npc.roleId === roleId)) return false;
  let cards;
  try {
    cards = root?.querySelectorAll?.('[data-local-npc-role]');
  } catch {
    return false;
  }
  if (!cards) return false;
  let card = null;
  try {
    for (const candidate of cards) {
      if (candidate?.dataset?.localNpcRole === roleId) {
        card = candidate;
        break;
      }
    }
  } catch {
    return false;
  }
  if (!card || typeof card.focus !== 'function') return false;
  try {
    if (typeof card.scrollIntoView === 'function') card.scrollIntoView({ block: 'center' });
    card.focus({ preventScroll: true });
    return true;
  } catch {
    return false;
  }
}
