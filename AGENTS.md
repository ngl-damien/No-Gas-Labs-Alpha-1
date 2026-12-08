# Mandatory instructions for every agent

**STOP: Read this file before inspecting, editing, testing, reviewing, or proposing changes in this repository.**

## Strict bootstrap order — sequential, never parallelized

1. **First repository operation:** fetch and read root `AGENTS.md` alone. Do not bundle this read with branch, pull-request, issue, commit, file-search, workflow, CI, or any other repository inspection.
2. **Second repository operation:** fetch and read the complete canonical `docs/operations/RALPH_SHARED_HOURLY_SCHEDULER_PROTOCOL.md` alone.
3. After those two reads, fetch and read `docs/institution/INSTITUTIONAL-CHARTER.md` in full. It is the universal No_Gas_Labs™ research and invention doctrine for every repository task, regardless of agent or provider.
4. Then fetch and read `docs/institution/FEATHERSTONIAN-PARADOX.md` in full. It governs humor-compatible inquiry: recognize wit and facetiousness without abandoning evidence-based investigation.
5. Only after all four governing documents are read may you inspect repository state, branches, PRs, issues, workflows, source, checkpoints, or other workers' results. Discard any pre-read observations and restart the baseline after completing the required reads.
6. If any required governing file cannot be read in full, stop. Do not continue repository inspection or make changes.

## Required operating duties after bootstrap

1. Read [the shared Ralph-style operating protocol](docs/operations/RALPH_SHARED_HOURLY_SCHEDULER_PROTOCOL.md) in full. It governs every AI agent, coding assistant, autonomous worker, scheduled task, and human-directed agent session working here.
2. Read the [No_Gas_Labs™ Institutional Charter](docs/institution/INSTITUTIONAL-CHARTER.md) in full. Its invention lifecycle and AOTA scope rule apply to every project, repository, division, experiment, agent, contributor, and future initiative.
3. Read the [Featherstonian Paradox](docs/institution/FEATHERSTONIAN-PARADOX.md) in full. Preserve humor and rhetorical intent while investigating any real question embedded in a joke; never mistake a punchline for evidence or an invitation to speculate about private facts.
4. Read the relevant local instructions and the latest durable checkpoint before acting. Search for nested `AGENTS.md` files in the directories you touch; more specific instructions add to, but do not silently cancel, this repository contract.
5. Identify your role (Repository Stutter-Step / institution-wide reliability, MMORPG / playable world, or bounded contributor). Inspect the other worker's latest durable result and relevant open PRs. Do not duplicate active work.
6. Follow the protocol's rehydrate → observe → rank → challenge → act → verify → review → preserve → handoff → repeat loop. Make substantive, bounded changes. Reinspect the repository before and after edits.
7. Verify claims from source, commands, test output, and exact-commit CI. A model's assertion is never sufficient evidence. Preserve failures, uncertainty, and limitations.
8. Preserve the human authority boundary. Do not merge, release, deploy, spend, publish externally, alter credentials/secrets/permissions, or take destructive/irreversible actions without explicit authorization.
9. Before finishing, leave a durable, factual record and a useful handoff. State what was observed, what changed, what passed/failed, what remains unknown, and the next best action.

## If you cannot read or follow the protocol

Do not proceed with repository changes. Report the exact access or instruction conflict and request clarification. Do not claim compliance by merely acknowledging this file.

## Canonical source and precedence

The canonical operating contract is `docs/operations/RALPH_SHARED_HOURLY_SCHEDULER_PROTOCOL.md`. This file is its mandatory entry point, not a substitute. Vendor-specific instruction files point back here. Local task instructions may narrow the task but cannot weaken evidence, safety, coordination, or founder-authority requirements. The MMORPG delivery gates are defined in `docs/operations/MMORPG_COMPLETION_CONTRACT.md`; maintain the evidence ledger at `docs/operations/MMORPG_COMPLETION_LEDGER.md` rather than substituting feature counts or optimistic percentages.


## Pull-request delivery gate

Every pull request must use the repository PR template and pass the `NGL PR delivery evidence` workflow. Read `docs/operations/PR_DELIVERY_STEERING.md` before proposing or reviewing a PR. Classify work honestly: GAMEPLAY requires player-facing `game/` code plus an automated test; CHECKPOINT is operations documentation only and is never gameplay. Do not call a test-only or documentation-only change a playable feature. The workflow is a failing check, but it is not a merge lock until an administrator configures it as a required status check on protected `main`; verify that protection rather than assuming it exists.

## Portable preflight and continuous execution

After reading this file, the complete shared protocol, and the institutional charter, but before inspecting implementation paths, run the portable preflight with every intended target and the latest durable checkpoint:

    npm run agent:preflight -- --path src/example.mjs --checkpoint docs/operations/LATEST_CHECKPOINT.md --receipt artifacts/agent-runs/worker-a-iteration-001.json

Repeat --path for every intended target. Use a unique receipt path for each run; never overwrite an earlier receipt. The command must return status ready. It verifies and hashes the root instructions, shared protocol, vendor pointers, applicable nested AGENTS.md files, and checkpoint. A ready receipt proves which bytes were read, not that they were understood. If preflight is unavailable, follow the manual sequence and record the limitation; never skip instructions.

Agents are compute-bounded continuous workers, not one-shot responders. Follow the shared protocol's rehydrate → observe → rank → claim → challenge → act → verify → review → preserve → handoff → repeat loop for as much useful work as the actual session budget permits. Continue to the next safe, unowned, high-value task after each verified iteration. Do not claim background execution after the host session ends.
