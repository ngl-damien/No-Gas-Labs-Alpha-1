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

function isArraySafely(value) {
  try {
    return Array.isArray(value);
  } catch {
    return false;
  }
}

/**
 * Convert the existing quest-trail projection into a display-only four-step guide.
 * Missing or inconsistent evidence stays unavailable; it is never guessed as zero.
 */
export function projectArmorBearerGuideProgress(milestone) {
  const unavailable = reason => Object.freeze({
    available: false, progress: null, complete: false, blockedReason: null, reason,
    steps: Object.freeze([])
  });
  const id = ownDataValue(milestone, 'id');
  const target = ownDataValue(milestone, 'target');
  const progress = ownDataValue(milestone, 'progress');
  const complete = ownDataValue(milestone, 'complete');
  const evidenceIds = ownDataValue(milestone, 'evidenceIds');
  if (!['founder-armor-bearer-delivery', 'witness-armor-bearer-delivery'].includes(id)) {
    return unavailable('The retained Armor Bearer objective is not available for this character.');
  }
  if (target !== 4 || !Number.isSafeInteger(progress) || progress < 0 || progress > 4 ||
      !isArraySafely(evidenceIds) || ownDataValue(evidenceIds, 'length') !== progress ||
      complete !== (progress === 4)) {
    return unavailable('Retained Armor Bearer evidence is incomplete or inconsistent; inspect the Chronicle before proceeding.');
  }

  const safeEvidenceIds = [];
  for (let index = 0; index < progress; index += 1) {
    const evidenceId = ownDataValue(evidenceIds, String(index));
    if (typeof evidenceId !== 'string' ||
        !/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(evidenceId) ||
        ['constructor', 'prototype', '__proto__'].includes(evidenceId)) {
      return unavailable('Retained Armor Bearer evidence contains an invalid Chronicle event reference.');
    }
    safeEvidenceIds.push(evidenceId);
  }
  if (new Set(safeEvidenceIds).size !== safeEvidenceIds.length) {
    return unavailable('Retained Armor Bearer evidence is incomplete or inconsistent; inspect the Chronicle before proceeding.');
  }

  let blockedReasonValue;
  try {
    const descriptor = Object.getOwnPropertyDescriptor(milestone, 'blockedReason');
    if (descriptor && !Object.hasOwn(descriptor, 'value')) {
      return unavailable('Retained Armor Bearer evidence is accessor-backed and cannot be inspected safely.');
    }
    blockedReasonValue = descriptor?.value;
  } catch {
    return unavailable('Retained Armor Bearer evidence cannot be inspected safely.');
  }
  if (blockedReasonValue !== undefined && blockedReasonValue !== null &&
      typeof blockedReasonValue !== 'string') {
    return unavailable('Retained Armor Bearer evidence is incomplete or inconsistent; inspect the Chronicle before proceeding.');
  }
  const blockedReason = typeof blockedReasonValue === 'string' && blockedReasonValue.trim()
    ? blockedReasonValue.trim() : null;
  return Object.freeze({
    available: true, progress, complete,
    blockedReason, reason: null,
    steps: Object.freeze(ARMOR_BEARER_HANDOFF_GUIDE.steps.map((step, index) => Object.freeze({
      ...step,
      status: index < progress ? 'complete'
        : index === progress ? blockedReason ? 'blocked' : 'next' : 'pending',
      evidenceEventId: safeEvidenceIds[index] || null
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
