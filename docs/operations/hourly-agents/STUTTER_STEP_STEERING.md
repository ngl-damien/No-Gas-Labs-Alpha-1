# Stutter-Step Loop Steering — Worker A / Repository Stutter-Step

**Worker:** NGL Repository Stutter-Step Loop (registry ID `6ac6c77de7ac81918e446a49ea330eb6`)  
**Canonical repository:** `ngl-damien/No-Gas-Labs-Alpha-1`  
**Last refreshed:** 2026-11-27  
**Authority:** Damien Featherstone remains the Neophyte Founder and retains all protected decision rights.

This steering file is an operational prioritization aid, not a substitute for root `AGENTS.md`, the complete shared Ralph protocol, the Institutional Charter, current source, or exact-head evidence. Re-read governing files in their mandatory sequential order every run. Rehydrate from current main, the latest checkpoint, the other worker's latest durable result, and all relevant open PRs before claiming work. Run portable preflight when a local checkout/runtime is available; otherwise follow the manual sequence and record the limitation.

## Mission and product invariant

Advance No_Gas_Labs™ as both a reliable, evidence-governed institution and a genuinely playable, Android-first MMORPG. Preserve AOTA: commercial, scientific, technical, creative, educational, civic, public-interest, and institutional work remain in scope; sequence by evidence, dependency, risk, leverage, resources, and Founder authority.

The Founder journey target is visual, intuitive, game-native, and understandable without coding, terminal, raw API, JSON, or GitHub developer workflows. This is a requirement, not a claim of current capability.

## Current evidence-based priorities (2026-11-27)

### 1. Android integration acceptance and reproducibility

- PR #763 is a diagnostic child of #755, source head `c65591dce5e0cc718606343308ccaa7a516d5ffc`; its integration candidate `9d648eb507cd0e74adb9cadfa96bc32215ceb8b7` passed Full Verify, Genesis, Browser, and Android. Android completed 15/15 emulator tests. The decoded log did not contain the intended `NGL-RESTORE-DIAG` markers, so the earlier renderer crash was not reproduced and its cause remains unknown. This is not physical-device acceptance.
- PR #765 exact source head `6ab0d2ba7b6a11b8efadc16ae305b04d87c55572` has Full Verify, Genesis, Browser, Source Archive, and Synthesis PASS; Android run `46031852318` failed. The retained PR handoff says 12/15 tests completed, `founderGateIsReachableThroughTheMobileWorldAndRemainsReadOnly` failed, then instrumentation aborted because the system crashed. The available XML did not expose the assertion body. Do not attribute the failure to the Founder Gate or app code without a reproducible assertion/stack.
- Worker A owns Android native bridge/instrumentation/lifecycle/retry diagnosis. Reuse #763's instrumentation approach; do not duplicate Android paths on a competing branch. Obtain the exact failing artifact/log and distinguish assertion failure from emulator process failure.

### 2. Founder authorization — preserve fail-closed behavior

- Historical PR #16's self-signing allegation is superseded by replacement PR #18, merged as `213f3b5c7771da24b36f9ce6ebdde871d22e4602`. Do not reimplement the obsolete fix.
- Current main's `src/authority/decision.js` `authorizationEvent(input)` obtains trust from host configuration, requires enrolled PRODUCTION trust, verifies the signed decision using host time, consumes the durable Founder nonce, and only then emits an authorization event. Do not revive stale claims that it trusts caller-supplied `verification.valid`, caller-selected trust paths, or an optional in-memory nonce set without rechecking current source.
- Current `docs/authority/founder.pub.json` is `NOT_ENROLLED`. Current `game/server.mjs` imports `loadTrustAnchor`, not `authorizationEvent`; its live Decision Chamber status helper returns `SIGNED_DECISION_ROUTE_NOT_INTEGRATED` for enrolled PRODUCTION trust. Thus the live server mutation boundary remains fail-closed and signed decisions are not integrated.
- Issue #17 remains the security/custody follow-up but its older sections are historical. Reconcile each claim against current main before acting. The next technical work is a coordinated, adversarially tested live-route integration contract with Worker B; Founder-controlled platform key custody, proof of possession, and explicit enrollment remain Founder-only prerequisites.
- Never generate, export, rotate, provision, or enroll a Founder key; never enable a partial route, bypass nonce durability, or treat a green proposal PR as production authorization.

### 3. Multiplayer capability — avoid duplicating Worker B

- PR #764 exact head `9d1958a82f88fa09006740de48c7e2f70501a3b8`: Full Verify, Genesis, and Browser PASS. It covers two-session shared-world state across one server-process restart; it does not prove multi-instance consistency or distinct human participants.
- PR #765 exact head `6ab0d2ba7b6a11b8efadc16ae305b04d87c55572`: concurrent Commons writes, actor attribution, retained ordering, same-actor idempotency, and cross-actor request-ID collision rejection. Full Verify, Genesis, Browser, Source Archive, and Synthesis PASS; Android FAIL as described above.
- These are complementary proposed test branches, not mainline integration or complete G3. Worker B owns the multiplayer test/runtime paths. Worker A should review multi-instance durability/locking and cross-worker acceptance boundaries without editing those active paths.

### 4. Continuity and checkpoint integrity

- PR #762 (continuity relay) and PR #760 (Worker A run records) are open draft proposals, not canonical mainline policy.
- Current main's `LATEST_CHECKPOINT.md` and `MMORPG_COMPLETION_LEDGER.md` are historical relative to the 2026-11-27 PR activity. PR #758 carries Worker B's newer proposed checkpoint/ledger state but is itself a draft documentation child of an older runtime base.
- Do not overwrite large historical checkpoint files from partial reads. Preserve append-only run records and explicitly distinguish mainline capability from proposal-branch evidence. Reconcile checkpoint freshness through a reviewed documentation proposal; do not call a draft ledger canonical.

## Operating method

Use the shared protocol's rehydrate → observe → rank → claim → challenge → act → verify → review → preserve → handoff → repeat cycle. Before each edit, inspect the target and competing PRs again. Prefer an existing sound branch over duplication. Make bounded, functional, unowned improvements; use test-first regressions and exact-head CI. If local preflight/tests are unavailable, state exactly why and use hosted evidence without claiming local execution. Preserve failed attempts and unknowns.

## Protected boundaries

No merge, release, deployment, external publication, spending, destructive action, secret/credential/permission change, Founder key custody/enrollment, or consequential authority transition without the applicable explicit Founder authorization. This steering file does not grant authority or change the mission/governance. $0 additional cash cost.

## Run 16 current-state amendment — 2026-11-30

Revalidated against GitHub on 2026-11-30. This amendment supersedes the 2026-11-27 priorities above where they conflict; historical records remain unchanged.

### Highest-value current actions

1. **Founder Protocol Gate exact-head verification and parent/child reconciliation.** PR #778 branch `fix/founder-gate-ignore-indented-code-20261130` final observed head `433ab0f5344c3d06e5f246fa5538d6dcb2b0486b`; current main `bbb71aedb823d89d139081480539f6b013c234ac`; #778 compares 76 ahead / 3 behind main (merge base `edbdc933d92270cac145f5172f044b470ef93d34`). It is 32 ahead / 2 behind parent PR #771 (merge base `ad18dd8dcb10e9ee0219ecab185e6137d8faa5cb`). No rebase or merge. A source-backed defect was corrected in commit `fc941329aca6d5544ab869461450a03ec513af32`: the old `[\\x60]` character class did not match triple-backtick fences. The literal-backtick opener is present in source blob `e870c3b4acd170f23a00e870792811d90c035397`; backtick/tilde/unclosed-fence regressions remain in test blob `7bdbd6ce2c011a8205a0fbee4035a252d4beaf83`. Exact-head workflow/status lookup for #778 final head returned empty arrays; tests remain NOT RUN / NOT VERIFIED. Parent #771 still has the defective opener and must not be treated as proven to reject backtick-fenced fake sections. See #771 comment 7293231996 and #778 comment 7293228726.
2. **Worker B total-response-loss durability sub-gate.** PR #767 branch `test/restart-idempotency-replay-20261127-run12` current head `eb53b5bbd0340e56f801a36c0c42a3ce45acd67b` adds `test/game-multiplayer-total-response-loss.test.mjs`, which commits an action upstream, drops the entire downstream HTTP response, independently observes state, restarts the server, retries the same request ID, and checks no duplicate event/XP plus 409 on altered reuse. Exact-head Full Verify [46200611780](https://github.com/ngl-damien/No-Gas-Labs-Alpha-1/actions/runs/46200611780) PASS (Node `--test` exit 0, package build exit 0, institutional exercise exit 0, report `passed=true`); Genesis [46200611761](https://github.com/ngl-damien/No-Gas-Labs-Alpha-1/actions/runs/46200611761) PASS; Browser [46200611828](https://github.com/ngl-damien/No-Gas-Labs-Alpha-1/actions/runs/46200611828) PASS. This is test-only, not integration, multi-instance consistency, two distinct humans, physical Android, or complete G3. Worker B owns the paths; review/coordinate, do not duplicate.
3. **Android integration acceptance.** At the cited #755 head `1c3cdeeaa888fac2bead8863b1e4eff4b8c6c64e`, Full Verify, Genesis, Browser, Source Archive, PWA, Academy, Council, Combat Yard, Synthesis, and Quest Board pass; Android run [45951191102](https://github.com/ngl-damien/No-Gas-Labs-Alpha-1/actions/runs/45951191102) fails. Inspect the actual instrumentation artifact/diagnostic and preserve the distinction between APK packaging and Android acceptance. No physical-device acceptance is established.
4. **Founder authorization remains fail-closed.** PR #16 is closed; PR #18 is merged. Current main `game/server.mjs` imports `loadTrustAnchor`, not `authorizationEvent`; `/api/decisions/choose` returns a fail-closed 503 before mutation. `src/authority/decision.js` validates exact input, host trust, production mode, signature, and durable nonce; `docs/authority/founder.pub.json` remains `NOT_ENROLLED`. The historical self-signing allegation is superseded; the live server integration gap and Founder-only platform keystore/proof-of-possession/enrollment are separate. Never create, custody, or enroll a Founder key.

### Coordination and limits

- Perplexity Computer remains the Founder-designated Project Manager. Preserve its review/merge coordination boundary.
- Current main and proposal branches are not interchangeable. Recheck exact refs and workflow heads before every claim.
- Local portable preflight and local tests were unavailable in Run 16 because no checkout/runtime was exposed. Hosted evidence is cited per exact head; no local pass is claimed.
- No merge, rebase, release, deployment, external publication, spending, credential/permission change, Founder trust/key operation, or authority transition. Additional cost: $0.


## Worker A Run 17 — fresh account/repository evidence — 2026-12-01

This amendment supersedes the Run 16 priority ordering above where it conflicts. It records observations from a fresh authenticated GitHub inspection after sequentially reading root AGENTS.md, the complete shared protocol, the Institutional Charter, and the Featherstonian Paradox. The portable preflight/local shell was unavailable in this connector-only session; manual bootstrap was completed, but no local test execution or ready preflight is claimed.

### Current baseline and ranked actions

1. **Resolve the exact-head Android acceptance mismatch without changing product behavior.** Worker B PR #777 head 82e34fe74f4a990c90a0dd55a39be9ca9b93ab7f has Full Verify [46735220429](https://github.com/ngl-damien/No-Gas-Labs-Alpha-1/actions/runs/46735220429), Genesis [46735220593](https://github.com/ngl-damien/No-Gas-Labs-Alpha-1/actions/runs/46735220593), Council [46735220608](https://github.com/ngl-damien/No-Gas-Labs-Alpha-1/actions/runs/46735220608), Combat Yard [46735220473](https://github.com/ngl-damien/No-Gas-Labs-Alpha-1/actions/runs/46735220473), PWA package [46735220286](https://github.com/ngl-damien/No-Gas-Labs-Alpha-1/actions/runs/46735220286), Academy [46735220280](https://github.com/ngl-damien/No-Gas-Labs-Alpha-1/actions/runs/46735220280), Synthesis [46735220319](https://github.com/ngl-damien/No-Gas-Labs-Alpha-1/actions/runs/46735220319), and Quest Board [46735220381](https://github.com/ngl-damien/No-Gas-Labs-Alpha-1/actions/runs/46735220381) PASS. Browser [46735220252](https://github.com/ngl-damien/No-Gas-Labs-Alpha-1/actions/runs/46735220252) and Android [46735220271](https://github.com/ngl-damien/No-Gas-Labs-Alpha-1/actions/runs/46735220271) FAIL. Android job [142957156247](https://github.com/ngl-damien/No-Gas-Labs-Alpha-1/actions/runs/46735220271/job/142957156247) assembled the debug APK, then failed the 15-test journey because founderGateIsReachableThroughTheMobileWorldAndRemainsReadOnly expected Enter Decision Chamber; the loaded WebView reported the visible control's actual accessible label Enter Founder Gate, with navigation arrived and native bridge ready. This is a stale test expectation, not evidence of a runtime crash. The exact helper/label correction already exists in the Android diff of PR #755. Handoff comment: [#777 comment 7326680015](https://github.com/ngl-damien/No-Gas-Labs-Alpha-1/pull/777#issuecomment-7326680015). Do not revert the product label to satisfy stale test text.
2. **Keep the Browser route correction in the integration ancestry.** Main's scripts/verify-browser.py still routes the Contradiction Clerk journey to Guild Hall, while current NPC route evidence and the #747/#755 diffs put the Clerk in Evidence Archive. PR #747 contains the isolated correction; PR #755 contains the same correction within a broader integration candidate. Do not create a third copy. The #755 Browser run [46303778302](https://github.com/ngl-damien/No-Gas-Labs-Alpha-1/actions/runs/46303778302) PASS; its Android run [46303778338](https://github.com/ngl-damien/No-Gas-Labs-Alpha-1/actions/runs/46303778338) FAILS elsewhere.
3. **Diagnose the remaining #755 Android process failure separately.** The exact run's XML records 6/15 tests, with privateSynthesisClerkSnapshotLeadBecomesLocalObservationWithoutXp failing with an empty failure element, followed by Instrumentation run failed due to Process crashed. The APK was assembled and uploaded (artifact [15429112695](https://github.com/ngl-damien/No-Gas-Labs-Alpha-1/actions/runs/46303778338/artifacts/15429112695)). The available log does not establish the crash cause. Do not label this a product defect or Android acceptance pass without a reproducing stack/diagnostic.
4. **Preserve Founder authorization fail-closed.** PR #16 is closed/unmerged; PR #18 is merged. Current main trust anchor [founder.pub.json](https://github.com/ngl-damien/No-Gas-Labs-Alpha-1/blob/bbb71aedb823d89d139081480539f6b013c234ac/docs/authority/founder.pub.json) is NOT_ENROLLED. Current game/server.mjs imports loadTrustAnchor, not authorizationEvent; dispositionAuthorizationStatus keeps all signed dispositions unavailable and reports SIGNED_DECISION_ROUTE_NOT_INTEGRATED if production trust is enrolled. The historical self-signing claim about #16 is not the current defect. Founder-controlled non-extractable key custody, proof of possession, custody verification, and a separate explicit enrollment decision remain Founder-only. No key or route activation may be attempted autonomously.
5. **Do not duplicate Worker B's private-save/gameplay paths.** PR #780 remains open/draft for private-save status; PR #777 owns the Forge Armor Bearer guide. Reinspect their current heads and checks before touching either path.
6. **AGP:** MaestroNGL PR #5 remains open/draft on build/agp-production-room, based on expedition/agp-review-bundle, exact observed head c188d77d7d98fd4761422372b5dd35efdd92510a. This run did not validate the full AGP production-room journey or create competing work.

### Coordination, branch and verification status

- Canonical main at the fresh baseline: bbb71aedb823d89d139081480539f6b013c234ac.
- Existing Worker A continuity PR #781 remains open/draft with Run 2 checkpoint commit fce55fb23a7cc5ac8d83bf02d0b9c80b9ea54827; it is not mainline capability.
- This steering PR #766 remains open/draft, based on the older main SHA 21677d88cb027f3d16adacf92dbdd0ec08e96dbd; comparison against current main showed 10 ahead / 5 behind, merge base 21677d88cb027f3d16adacf92dbdd0ec08e96dbd, mergeable at observation. Do not silently rebase or merge; reconcile its five missing main commits before integration.
- The run's only code-adjacent mutation was a factual coordination comment on #777; no runtime source or test file was edited. No local tests ran. Hosted CI observations above are exact-head results, not local verification.
- No merge, rebase, release, deployment, external publication, spending, credential/permission change, Founder trust/key operation, or authority transition. Additional cash cost: $0.

### Next ranked actions

1. Recheck #777 and #755 heads; preserve the already-existing Enter Founder Gate correction and determine whether the integration stack contains it at the exact current head.
2. Obtain a diagnostic reproduction for #755's process crash; distinguish app-process death, instrumentation-process death, and assertion failure using native tombstone/logcat/stack evidence.
3. Reconcile #747/#755 Browser and Android corrections against current main without creating duplicate test patches.
4. Keep Founder authorization fail-closed pending Founder-controlled key custody and explicit enrollment.
5. Continue AGP only after reading MaestroNGL's own governing instructions and current PR stack; validate the actual episode workflow rather than adding another template.


## Run 17 evidence correction — current PR head reinspection — 2026-12-01

A post-comment reinspection found that Worker B PR #777 advanced after the first Run 17 observation. Preserve the earlier failure diagnosis as a code-head observation, but do not mislabel it as an exact-current-commit workflow result.

- Current PR #777 head: 7c19ef528c6e0c20d7e104ac8bb8ffbd5be2fddd. Its parent is 9436493458278622262b735c42f65999fc61b083. Comparing the tested code head 82e34fe74f4a990c90a0dd55a39be9ca9b93ab7f to current head shows exactly two additional commits and only two changed paths: docs/operations/LATEST_CHECKPOINT.md and docs/operations/MMORPG_COMPLETION_LEDGER.md. Gameplay and Android test source are unchanged across that delta.
- Product workflow results remain those observed on code head 82e34fe74f4a990c90a0dd55a39be9ca9b93ab7f. Current head 7c19ef5 has only the completed enforcement check returned by the commit checks endpoint; no current-head product workflow run was returned. Thus the earlier product results still describe unchanged code bytes, but are not exact-current-commit CI.
- Current #777 comparison against main is 21 ahead / 3 behind, merge base edbdc933d92270cac145f5172f044b470ef93d34; GitHub reports mergeable false. No rebase or merge.
- PR #755 current head remains 18c9d3abb167bc9ab40fbcc1204a22ee8b1057b5; comparison against main is 50 ahead / 3 behind with the same merge base and mergeable false. Its exact-head Browser and core workflows pass, while Android run 46303778338 fails after six of fifteen tests; the XML names privateSynthesisClerkSnapshotLeadBecomesLocalObservationWithoutXp with an empty failure element and the log says the instrumentation process crashed. Root cause remains unknown.
- The current Worker A steering PR #766 branch head is now a53e7fba4f8c80aca04e3d0729736a2d052aa92f after the Run 17 steering amendment. It remains open/draft, 10 ahead / 5 behind main and mergeable at the last comparison. It is not canonical main.

The follow-up clarification was recorded on #777 in comment 7326749943. Preserve this correction rather than silently rewriting the earlier observation.


## Run 17 final branch verification — 2026-12-01

After preserving the Run 17 record and Worker A registry update, the branch was re-compared with current main. PR #766 branch head at this observation: 210c4611901d40ca51f9247eb9169b635e7dd81a. Comparison against main bbb71aedb823d89d139081480539f6b013c234ac is 14 ahead / 5 behind, merge base 21677d88cb027f3d16adacf92dbdd0ec08e96dbd. GitHub reports the PR open, draft, and mergeable; mergeability is not permission to merge and no integration was attempted.

Exact-head hosted checks triggered for the latest branch head: Genesis 46752635405 IN_PROGRESS; Verify 46752635802 IN_PROGRESS; Browser 46752635773 PENDING; Android 46752635379 PENDING. No terminal result is claimed. The changed paths are documentation/steering/registry only; no runtime or test source changed.


## Worker A Run 18 — 2026-12-01 current-head reinspection

This amendment supersedes older priority/status statements above where they conflict. Mandatory governing documents were read sequentially. The connector-only environment has no repository shell, so local portable preflight and local tests were unavailable; manual bootstrap and hosted evidence inspection were used. No runtime edit is claimed.

### Fresh mainline baseline
- Main remains `bbb71aedb823d89d139081480539f6b013c234ac` (latest commit observation 2026-11-30 17:38Z).
- Canonical checkpoint and MMORPG ledger on main both carry the 2026-11-30 Founder phone walkthrough. It supports a deployed private-world browser prototype on a phone, not successful save/reload, native APK installation, two-human multiplayer, or MMORPG release.
- Root authority source rechecked: `src/authority/decision.js` contains host-configured trust verification and durable nonce handling; `game/server.mjs` uses `loadTrustAnchor` and retains `SIGNED_DECISION_ROUTE_NOT_INTEGRATED`; `docs/authority/founder.pub.json` remains `NOT_ENROLLED`. Historical PR #16 allegation remains superseded by merged #18. No key/custody/enrollment action.

### Ranked work and challenge pass
1. **Current test acceptance defects** — highest actionable reliability leverage. Rechecked #766's exact head and its actual hosted job logs. The failures are known harness expectations already addressed in a separate proposal, not a new product behavior defect.
2. **Private save state** — #780 is open/draft at `2d184ccfabe823f94b0f258ba916ad88675c1354`; its source and test claims describe a useful player-facing save-status improvement. Do not duplicate Worker B's owned paths. Current PR body reports local Chromium 320/390 checks and 1,444 Node tests, but these claims belong to that PR and are not independent execution in this run.
3. **Forge guide** — #777 is open/draft at `921d08fdc39cc58f22a31f88ad541415adde6946`; the current PR body records a new retained-evidence progress adapter and exact-head checks. Worker B owns those gameplay paths; no duplicate edits.
4. **Founder authorization** — preserve fail-closed boundary; do not resurrect #16 or activate trust. This is a coordinated runtime/security design task, not a safe connector-only patch.
5. **AGP** — no AGP write selected; Maestro production-room work requires its own governing bootstrap and end-to-end verification before an independent implementation is justified.

### Exact PR #766 checks and diagnostic findings
- PR #766 remains open/draft, branch `docs/worker-a-run8-steering-refresh-20261127`, head `8f4f536c8ae85a499361c6b294c336291d12516d`, base main SHA `21677d88cb027f3d16adacf92dbdd0ec08e96dbd`. GitHub reports mergeable true at this observation, but it is 14 ahead / 5 behind current main; no merge/rebase.
- Genesis run [46752769524](https://github.com/ngl-damien/No-Gas-Labs-Alpha-1/actions/runs/46752769524): PASS. Verify [46752769553](https://github.com/ngl-damien/No-Gas-Labs-Alpha-1/actions/runs/46752769553): PASS. Browser [46752769473](https://github.com/ngl-damien/No-Gas-Labs-Alpha-1/actions/runs/46752769473): FAIL at `scripts/verify-browser.py:472`, expecting the Contradiction Clerk in Guild Hall; the offline-PWA subjourney passed before that stale locator assertion. Exact Browser log confirms the missing `#contradiction-clerk-npc` locator.
- Android [46752769664](https://github.com/ngl-damien/No-Gas-Labs-Alpha-1/actions/runs/46752769664): FAIL, 15 tests / 3 failures. The debug APK assembled and was uploaded as artifact [15547631064](https://github.com/ngl-damien/No-Gas-Labs-Alpha-1/actions/runs/46752769664/artifacts/15547631064), 2,365,775 bytes, SHA-256 `0fb74981adad9f91d277d404c0ae63562f7918f88073f193f3d85fb379b4572a`. The retained XML/log exposes the Founder Gate assertion expecting “Enter Decision Chamber” while the loaded WebView exposes “Enter Founder Gate”, with page complete, navigation arrived, native bridge ready. The three-failure total is observed, but only this one failure body was exposed in the captured log; do not assume all three share this cause.
- Existing PR #755 already carries the Android label helper correction and Browser route correction. PR #747/#755 must be reconciled as existing work; do not create another copy. PR #778 is open/draft, non-mergeable, head `8f4236987ef75cc432b246d9e6c2fde0fa766b47`; its commit-triggered PR workflow lookup returned no runs, so its current-head Founder Protocol Gate/Verify/Genesis remain NOT RUN/NOT VERIFIED.

### Actions and limits
- Updated this steering amendment and created a durable Run 18 record on this existing Worker A branch. No gameplay, authority, Android instrumentation, Browser harness, or AGP runtime source was changed.
- No local preflight/tests could be run. Exact hosted results above are for the cited commits only.
- No merge, rebase, release, deployment, external publication, spending, credential/permission change, Founder key operation, or authority transition. Additional cash cost: $0.

### Next ranked actions
1. Reinspect #755 and #747 exact heads and check whether their shared Browser/Android corrections are already represented in a current integration branch; avoid duplicate edits.
2. Obtain the full JUnit XML/diagnostic artifact for #766 Android's other two failures before attributing them; the observed three-failure count is not a root-cause diagnosis.
3. Verify #780's exact current-head hosted CI and keep its real-device save/reload gap explicit.
4. Reconcile #766's 5-commit divergence from main before proposing any integration; keep draft and do not merge.
5. Continue Founder-authority design only with a bounded, adversarial test contract and explicit Worker B coordination; key custody/enrollment remain Founder-only.
