# Founder Device Acceptance Evidence — 2026-11-30

**Classification:** Founder-provided external observation; Android browser; deployed public static build; private/local world mode.  
**Purpose:** Preserve the first recorded Founder walkthrough of the deployed Alpha-1 playable world so later agents distinguish an actual device demonstration from CI, package, or deployment claims.

## Source and provenance

- **Source:** Founder-supplied screen recording in the ChatGPT conversation, filename `screen-20261130-105343.mp4`.
- **Duration:** 160.682 seconds; 720 × 1604 H.264 video with AAC audio.
- **SHA-256 of supplied recording:** `ead143b55c102edb53f5526bbc6a2d9198f69b59ef5673bf15830361fb3c288a`.
- **Observed host in browser address bar:** `alpha-1-public.onrender.com` (the public Render static site).
- **Repository baseline at observation:** `main` at `23f81a3758ddbf552106bdc8c580db0006e45d98`; Render's public replacement service was observed reporting its deploy of that commit as `live`.
- **Evidence custody:** The original 127 MB recording remains the Founder-supplied conversation attachment and is not copied into this public repository. The SHA-256 above identifies the exact supplied bytes. This record is an observation summary, not a substitute for the original recording.

## What the recording directly demonstrates

1. The public Render URL loads in an Android mobile browser and renders the No_Gas_Labs™ launch screen.
2. The Founder selects **Play your world** and enters a top-down, tile-based private world.
3. The world view renders a character, map, buildings/locations, directional touch controls, and a bottom navigation bar with Places, Make something, Character, Journal, and Launch.
4. The on-screen Founder Quest 1 card presents the objective **Make your first place**, with a route toward the Making Bench and additional objectives.
5. The recording shows navigation/movement in the world and opening interactive institutional interfaces, including the Moonshot Field research-proposal form. The form itself distinguishes a proposal from an experiment result, truth claim, XP award, or authorization.
6. The Launchpad exhibition reports **3 playable creations** and labels the activity a technical launch rehearsal, explicitly not audience, demand, or revenue evidence.

These are observed UI/device behaviors in the recording. They establish a real, deployed, phone-accessible playable prototype/vertical-slice surface—not a completed MMORPG.

## Important limits visible in the same recording

- The world is explicitly labelled **Private world · saved on this device**. The recording uses the private-play path; it does not demonstrate entry into the shared world.
- The visible quest panel reports **0 places made**, **0 world XP**, and zero retained events for the shown objectives. Quest completion/progression is therefore not demonstrated.
- The recording displays a device-storage-full/unavailable warning and says the attempted change was not saved. The Founder subsequently clarified that the phone's storage was full. Treat this as a device-capacity limitation for this session, not as proof of an application persistence defect.
- No reload-after-save, cross-device restoration, two-human session, shared-world event propagation, server restart, multi-instance consistency, or native Android APK installation is demonstrated.
- The exhibition's “3 playable creations” is a UI-reported local artifact check, not independent evidence that three complete products or releases exist.

## Acceptance interpretation

| Capability | Evidence status | Basis |
|---|---|---|
| Public deployed page opens on Android browser | **OBSERVED** | Founder recording shows public Render hostname and loaded launch screen |
| Private/local world enters and renders | **OBSERVED** | Founder recording shows private-world map and player UI |
| Mobile movement/navigation controls render and are used | **OBSERVED** | Recording shows directional controls and movement/navigation |
| Institutional interface opens | **OBSERVED** | Moonshot Field proposal interface visibly opens |
| First-place quest completes | **NOT DEMONSTRATED** | Quest remains open; 0 places / 0 XP visible |
| Local save survives reload | **NOT DEMONSTRATED** | Storage warning; no successful save/reload cycle |
| Shared multiplayer works on physical devices | **NOT DEMONSTRATED** | Private-world path only |
| Native Android application installed | **NOT DEMONSTRATED** | Browser session, not an APK installation |
| MMORPG release gates complete | **NOT ESTABLISHED** | Mandatory persistence, multiplayer, RPG/social, operations, and acceptance gates remain |

## Why this is a milestone

This is the first Founder-supplied recording in this evidence set showing the deployed public Alpha-1 build actually opened and exercised on a phone, with the player-facing world—not merely a CI screenshot, source tree, package artifact, or Render status page. It closes a real product-evidence gap: **deployed-on-phone, playable private-world prototype observed**.

Use the stage label **playable prototype / early vertical-slice surface**. Do not call it a multiplayer alpha or MMORPG release. The strongest next acceptance sequence is: free device storage without deleting the world → make one place → confirm successful local save → reload and verify restoration → separately enter shared world and verify server-confirmed state.

## Agent handling

- Treat this Founder recording as external device evidence, not source-code proof or CI.
- Preserve the private-vs-shared distinction.
- Do not infer a save defect from the storage warning; the Founder attributed the full-storage condition to the phone.
- Do not award XP, complete quests, or update canonical game state from this observation.
- Do not publish the original recording or any private device content elsewhere without explicit Founder authorization.
