# Pull-request delivery steering

**Purpose:** make it harder to mistake paperwork, green checks, or disconnected implementation fragments for MMORPG advancement.

## Enforced classification

Every pull request must identify one delivery type and provide a concrete outcome, verification evidence, and remaining limitations. The `NGL PR delivery gate` workflow checks those declarations against the actual changed paths.

- **GAMEPLAY:** must change player-facing code under `game/` and include an automated test.
- **RELIABILITY:** must change executable source and include an automated regression test.
- **GOVERNANCE:** must change a canonical governance document or GitHub control under `docs/institution/`, `docs/operations/`, or `.github/`.
- **CHECKPOINT:** may only change `docs/operations/`; it is continuity work, never gameplay.
- **OTHER:** must still explain the outcome, evidence, and limitations.

The gate rejects missing or placeholder sections, documentation-only changes labelled GAMEPLAY, and source changes labelled RELIABILITY without tests. The `pull_request` workflow is the bootstrap check for this proposal. After it is present on the base branch, `ngl-trusted-pr-delivery-gate.yml` runs as `pull_request_target`, checks out the exact base commit, and executes the validator from that trusted commit—not code supplied by the proposed PR. It does not award XP, approve claims, certify evidence, authorize decisions, merge, release, or deploy.

## Required use in MMORPG work

A run that changes no player-facing runtime behavior must not be described as gameplay advancement. A test-only red/green sequence is verification work, not a completed player feature. For a gameplay claim, the PR must show the player-facing code, the automated test that exercises it, exact-head verification, and any mobile/device limitations.

The worker's next action is determined by the current product bottleneck, not by the easiest available documentation task. The MMORPG Completion Contract and evidence ledger remain authoritative for product-stage claims.

## Important enforcement boundary

The trusted workflow produces a failing pull-request status when its rules are violated. **It cannot prevent merging while the repository's main branch remains unprotected.** On 2026-11-28, the GitHub branch endpoint reported `protected: false` and `required_status_checks.enforcement_level: off`. The available GitHub connection supports repository writes but only GET for branch-protection/ruleset administration. Therefore the required-check rule itself still needs an administrator-capable branch-protection change; do not claim the repository is fully protected until a subsequent GET verifies the rule is active.

## Human authority and evidence

This steering layer is operational, not constitutional. It does not alter Founder authority, trust enrollment, protected permissions, mission, or consequential decision rights. A model assertion is never sufficient evidence. Failed, cancelled, and inconclusive results remain distinct and visible.
