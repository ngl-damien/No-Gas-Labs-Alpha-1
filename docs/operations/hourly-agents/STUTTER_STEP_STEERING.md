# Repository Stutter-Step Steering — Worker A

**Authority:** Damien Featherstone, Neophyte Founder. Founder authority remains unchanged. Perplexity's Project Manager designation is coordination authority only and does not grant sovereignty.

## Current evidence baseline — 2026-12-01

- Canonical `main` observed at `bbb71aedb823d89d139081480539f6b013c234ac`.
- Root `AGENTS.md`, the complete shared Ralph protocol, Institutional Charter, and Featherstonian Paradox were read sequentially in this run.
- The portable preflight could not be run locally: both registered Desktop Commander devices are offline. Manual bootstrap was completed; local tests and a local diff are unavailable. Do not claim local verification.
- Canonical checkpoint `docs/operations/LATEST_CHECKPOINT.md` exists on main (blob `7aaf6a7c77d7e527951ae97364e85a34d7a6c72e`). Earlier steering claims that it is missing and points to PR #283 are stale.
- Current Worker A steering and registry were inspected. The registry's run-271/#713 history is stale relative to current open PRs and should be refreshed only with exact evidence.
- Open PR inventory was refreshed. Current relevant work includes #747, #755, #780, #781, #777, #766, #763 and #757–#759. Do not treat older PR numbers or heads in prior reports as current without rechecking.

## Corrected priorities

1. **Resolve current Android acceptance failure without guessing.** PR #755 exact head `18c9d3abb167bc9ab40fbcc1204a22ee8b1057b5` has passing Verify, Genesis, Browser, Quest Board, Synthesis, Council, Academy, Combat Yard, Source Archive and PWA workflows. Its Android run `46303778338` failed in `privateSynthesisClerkSnapshotLeadBecomesLocalObservationWithoutXp`; the retained JUnit failure element is empty. APK assembly passed and artifact `15429112695` was uploaded. Inspect the complete failure timeline and instrumentation/native diagnostics before proposing a repair. Do not label this a confirmed app crash or test defect.
2. **Coordinate Browser fix integration.** PR #747's `scripts/verify-browser.py` blob is `d2381bbda24c070448c1e6972ee18bd8e88ea058`; the same path at #755's head has the identical blob. #747 is 11 commits ahead and 5 behind main with merge base `21677d88cb027f3d16adacf92dbdd0ec08e96dbd`. #755 is the broader integration candidate and currently reports `mergeable: false`. Treat the Browser repair as one shared implementation, not two separate fixes. Recheck base/head ancestry and exact-head checks before any recommendation. Do not merge.
3. **Preserve save-state progress.** #780 contains private-world save-status behavior and its own browser tests. Its own PR description distinguishes local Chromium verification from physical-device acceptance. Do not duplicate or claim phone verification.
4. **Founder authorization.** Historical PR #16 is closed/unmerged and is not the current defect. Current `game/server.mjs` uses `loadTrustAnchor` and deliberately returns `SIGNED_DECISION_ROUTE_NOT_INTEGRATED` when a production trust anchor exists because signed payload verification is not wired into the live Decision Chamber route. Founder trust remains `NOT_ENROLLED`. Do not provision keys, enroll trust, or bypass the fail-closed route. Review #756–#759 as test proposals against current main before selecting further work.
5. **AGP and linked repositories.** Inspect actual source and each repository's own governing instructions before touching it. Prefer reviewing the existing MaestroNGL production-room stack over creating another template or competing pipeline.

## Operating constraints

- Follow root AGENTS and the full shared protocol every run. Read the other worker's latest durable result and active PR ownership before claiming work.
- Reinspect the candidate immediately before edits and after verification.
- Prefer a real, unowned, source-backed defect. Do not create a new PR merely to record activity.
- Use a safe branch; no merges, releases, deployments, external publication, spending, credential/key/permission changes, or Founder-authority changes.
- If local preflight/tests are unavailable, state that plainly and use exact-head hosted CI only where it provides relevant evidence.
- Distinguish observed, implemented, tested, verified, proposed, and blocked.
- Preserve failures and negative results. A green test proves only the behavior it actually exercises.
- $0 additional cost.

## Next handoff

First recheck PR #755's exact current head, workflow results, and full Android job diagnostics. Then determine whether the failure is reproducible or whether the CI artifact lacks sufficient evidence. Do not modify Worker B's gameplay-owned paths to work around a test. Only after this, inspect the current authority test stack and identify a narrow, independent missing negative case.