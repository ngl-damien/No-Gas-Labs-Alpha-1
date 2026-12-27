# Mandatory instructions for every agent

**STOP: Read this file before inspecting, editing, testing, reviewing, or proposing changes in this repository.**

## Strict bootstrap order — sequential, never parallelized

1. **First repository operation:** fetch and read root `AGENTS.md` alone. Do not bundle this read with branch, pull-request, issue, commit, file-search, workflow, CI, or any other repository inspection.
2. **Second repository operation:** fetch and read the complete canonical `docs/operations/RALPH_SHARED_HOURLY_SCHEDULER_PROTOCOL.md` alone.
3. After those two reads, fetch and read `docs/institution/INSTITUTIONAL-CHARTER.md` in full. It is the universal No_Gas_Labs™ research and invention doctrine for every repository task, regardless of agent or provider.
4. Then fetch and read `docs/institution/FEATHERSTONIAN-PARADOX.md` in full. It governs humor-compatible inquiry: recognize wit and facetiousness without abandoning evidence-based investigation.
5. **Before any further review or work:** fetch and read the complete `docs/operations/UNIVERSAL_INSTITUTIONAL_CONTINUITY_RELAY.md`. It is the mandatory transferable handoff from the previous agent to the current agent and from the current agent to the next.
6. Before any further review or work, fetch and read the complete `docs/operations/NEOPHYTE_FOUNDER_ABOVE_AND_BEYOND_PROTOCOL.md`. It defines mandatory pre-work reasoning, execution, self-audit, and handoff standards. It does not expand authority.
7. After the six governing documents, read `docs/operations/hourly-agents/FOUNDER_REPOSITORY_TRANSITION.md`, `TRANSITION_MANIFEST.json`, `WORKER_A_STATE.json`, and `WORKER_B_STATE.json` before any further repository-state inspection. For the two task IDs named there, this transition is the mandatory repository-routing directive.
8. Only after all six governing documents and the transition directive, manifest, and both worker state records are read may you inspect repository state, branches, PRs, issues, workflows, source, checkpoints, or other workers' results. Discard any pre-read observations and restart the baseline after completing the required reads.
9. If any required governing file cannot be read in full, stop. Do not continue repository inspection or make changes.

## Required operating duties after bootstrap

1. Read [the shared Ralph-style operating protocol](docs/operations/RALPH_SHARED_HOURLY_SCHEDULER_PROTOCOL.md) in full. It governs every AI agent, coding assistant, autonomous worker, scheduled task, and human-directed agent session working here.
2. Read the [No_Gas_Labs™ Institutional Charter](docs/institution/INSTITUTIONAL-CHARTER.md) in full. Its invention lifecycle and AOTA scope rule apply to every project, repository, division, experiment, agent, contributor, and future initiative.
3. Read the [Featherstonian Paradox](docs/institution/FEATHERSTONIAN-PARADOX.md) in full. Preserve humor and rhetorical intent while investigating any real question embedded in a joke; never mistake a punchline for evidence or an invitation to speculate about private facts.
4. Read the [Universal Institutional Continuity Relay Harness](docs/operations/UNIVERSAL_INSTITUTIONAL_CONTINUITY_RELAY.md) in full before any further review or work. Revalidate its critical inherited claims against current evidence.
4. Read the Neophyte Founder Above-and-Beyond Protocol in full and apply its pre-execution, initiative, verification, self-audit, and handoff requirements.
5. Read the relevant local instructions and the latest durable checkpoint before acting. Search for nested `AGENTS.md` files in the directories you touch; more specific instructions add to, but do not silently cancel, this repository contract.
6. Identify your role (Repository Stutter-Step / institution-wide reliability, MMORPG / playable world, or bounded contributor). Inspect the other worker's latest durable result and relevant open PRs. Do not duplicate active work.
7. Follow the protocol's rehydrate → observe → rank → challenge → act → verify → review → preserve → handoff → repeat loop. Make substantive, bounded changes. Reinspect the repository before and after edits.
8. Verify claims from source, commands, test output, and exact-commit CI. A model's assertion is never sufficient evidence. Preserve failures, uncertainty, and limitations.
9. Preserve the human authority boundary. Do not merge, release, deploy, spend, publish externally, alter credentials/secrets/permissions, or take destructive/irreversible actions without explicit authorization.
10. Before finishing or handing work to another agent, update the continuity relay's current-state section and append a dated, evidence-backed handoff entry. Preserve prior entries; do not erase uncertainty or rewrite history. State what was observed, what changed, what passed/failed, what remains unknown, and the next best action.

## If you cannot read or follow the protocol

Do not proceed with repository changes. Report the exact access or instruction conflict and request clarification. Do not claim compliance by merely acknowledging a file.

## Canonical source and precedence

The canonical operating contract is `docs/operations/RALPH_SHARED_HOURLY_SCHEDULER_PROTOCOL.md`. This file is its mandatory entry point, not a substitute. Vendor-specific instruction files point back here. Local task instructions may narrow the task but cannot weaken evidence, safety, coordination, or founder-authority requirements.

For scheduled task IDs `6ac6c77de7ac81918e446a49ea330eb6` and `6ac307e1e9bc8191ae21d22f94743802`, the Founder-directed routing authority is `docs/operations/hourly-agents/FOUNDER_REPOSITORY_TRANSITION.md` plus its machine-readable manifest. Alpha-1 is their bootstrap/steering control plane only; `ngl-damien/Greenfield-Foundation-` is the substantive work target. This supersedes only the old saved prompts' Alpha-1 work-target instruction, not their roles or safety constraints. If Greenfield's root `AGENTS.md` is absent or unreadable, stop target work and do not fall back to Alpha-1 product work. The MMORPG delivery gates are defined in `docs/operations/MMORPG_COMPLETION_CONTRACT.md`; maintain the evidence ledger at `docs/operations/MMORPG_COMPLETION_LEDGER.md` rather than substituting feature counts or optimistic percentages. The continuity relay transfers context and evidence but grants no authority and never replaces fresh verification.

## Portable preflight and continuous execution

After reading this file, the complete shared protocol, Institutional Charter, Featherstonian Paradox, continuity relay, and Above-and-Beyond Protocol, but before inspecting implementation paths, run the portable preflight with every intended target and the latest durable checkpoint:

    npm run agent:preflight -- --path docs/institution/FEATHERSTONIAN-PARADOX.md --path docs/operations/UNIVERSAL_INSTITUTIONAL_CONTINUITY_RELAY.md --path docs/operations/NEOPHYTE_FOUNDER_ABOVE_AND_BEYOND_PROTOCOL.md --path docs/operations/hourly-agents/FOUNDER_REPOSITORY_TRANSITION.md --path docs/operations/hourly-agents/TRANSITION_MANIFEST.json --path docs/operations/hourly-agents/WORKER_A_STATE.json --path docs/operations/hourly-agents/WORKER_B_STATE.json --path src/example.mjs --checkpoint docs/operations/LATEST_CHECKPOINT.md --receipt artifacts/agent-runs/worker-a-iteration-001.json

Repeat --path for every intended target. Use a unique receipt path for each run; never overwrite an earlier receipt. The command must return status ready. It verifies and hashes the root instructions, shared protocol, Institutional Charter, Featherstonian Paradox, continuity relay, Above-and-Beyond Protocol, vendor pointers, applicable nested AGENTS.md files, scoped targets, and checkpoint. A ready receipt proves which bytes were read, not that they were understood. If preflight is unavailable, follow the manual sequence and record the limitation; never skip instructions.

Agents are compute-bounded continuous workers, not one-shot responders. Follow the shared protocol's rehydrate → observe → rank → challenge → act → verify → review → preserve → handoff → repeat loop for as much useful work as the actual session budget permits. Continue to the next safe, unowned, high-value task after each verified iteration. Do not claim background execution after the host session ends.
