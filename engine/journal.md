# Journal

Append-only. One dated entry per session. Never edit an earlier entry; append an amendment naming the claim it corrects.

---

## 2026-12-07T20:20Z — Session 1 — Project Manager (Perplexity Computer)

**Prior state inspected:** root `AGENTS.md`, complete `docs/operations/RALPH_SHARED_HOURLY_SCHEDULER_PROTOCOL.md`, `docs/institution/INSTITUTIONAL-CHARTER.md`, `docs/institution/FEATHERSTONIAN-PARADOX.md`, `docs/operations/LATEST_CHECKPOINT.md`, `PROJECT_MANAGER.md`, `experiment-001/`, and the completion ledger. Bootstrap was read manually; `npm run agent:preflight` was not run in this session, which is a recorded process limitation, not a claimed pass.

**Objective:** replace the reviewed 7-record / 6-domain / 7-classification specification with the smallest engine that could be proven to work, and answer Exercise 001 from repository evidence rather than from opinion.

**Why it ranked highest:** three separate reviews identified the same failure mode — a governance system that grows faster than the capability it is meant to develop. Manufacturing more specification would have reproduced the defect.

**Changed:** `engine/README.md`, `engine/HANDOFF.md`, `engine/state.json`, `engine/journal.md`, `engine/exercises/001.md`, `engine/BLIND-TEST.md`, `engine/verify.mjs`, `engine/verify.test.mjs`, `engine/evidence/2026-12-07-account-snapshot.txt`, `.github/workflows/engine.yml`. Branch `engine/v0.1-foundation`. No merge, release, deployment, spend, credential, or permission change.

**Verification:** `node engine/verify.mjs --run` exits 0 at this tree (5 verified claims, 9 claims total, handoff 378/400 words). `node --test engine/verify.test.mjs` passes 9 of 9 adversarial cases on Node 20 locally, including the two that must succeed (baseline, journal append) and seven that must fail. Hosted CI result is not claimed here and must be read from the `Engine` workflow run, not from this entry.

**Observed vs claimed:** the counts in C-001/C-003 are a point-in-time `gh` observation recorded to a hashed file. They are not a standing fact about the account.

**Negative result worth keeping:** the repository contains no record of the Founder's answer to Exercise 001. Claude asked the question in the reviewed transcript; this session could not answer it from evidence and did not invent one.

**Next action:** blind handoff test, scored, before any format extension.
