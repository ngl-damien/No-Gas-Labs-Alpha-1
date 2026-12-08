# Founder Development Engine — v0.1

**Canonical location:** this directory, in `ngl-damien/No-Gas-Labs-Alpha-1`, on `main`.
**Version:** 0.1.0
**Rule:** if a new AI cannot continue correctly from `HANDOFF.md` alone, the engine does not exist yet.

## What this is

An institution is not a context window. The record is the institution; every model is a temporary worker.

This replaces the reviewed specification's seven record types, six domains, and nine-part handoff with three files, one rule, and one test. The six domains become exercise numbers. The adversarial council is deferred until there is something real to disagree about.

## The four files

| File | Role | Mutability |
| --- | --- | --- |
| `HANDOFF.md` | The only thing pasted into a new chat. Hard limit: 400 words. | Rewritten each session |
| `state.json` | Machine-readable truth: claims, evidence class, proof, open questions, next action | Appended; claims never reclassified in place |
| `journal.md` | Human-readable, dated, one entry per session | Append-only; no edits, only amendments |
| `exercises/NNN.md` | The actual work | Appended |

Git is the audit trail. No force-push to `main`. A correction is a new entry naming the claim it corrects, never a silent rewrite.

## The promotion rule

A claim may be labeled `VERIFIED_OBSERVATION` only if it carries **machine-checkable proof**:

- `file_sha256` — a committed evidence file, hashed; validator recomputes the hash
- `commit` — a commit SHA, plus path; validator confirms the commit and path exist
- `test` — a command that must exit 0; validator runs it
- `url` — an HTTP endpoint; validator fetches it and compares status

Everything else is `INHERITED_CLAIM`, `HYPOTHESIS`, `FOUNDER_DECISION`, or `ASSISTANT_RECOMMENDATION`. An AI writing "I verified X" produces an inherited claim. That sentence is not evidence and never will be.

This is enforced, not requested: `node engine/verify.mjs` fails on a `VERIFIED_OBSERVATION` without a valid proof, on a stale file hash, on a missing commit, on a `HANDOFF.md` over 400 words, and on any edit to `journal.md` history.

## The acceptance test

The engine's product is not the schema. It is whether a fresh model, given only `HANDOFF.md` and `state.json`, answers four questions correctly:

1. What is verified?
2. What is merely inherited?
3. What is unfinished?
4. What should happen next?

Any wrong answer means the file failed, not the model. Protocol and scoring: `BLIND-TEST.md`. Re-run it after every format change. A baseline run is required before the format is extended.

## What is deliberately absent

Six capability domains, an opportunity archive, and a multi-AI adversarial council. Each was defensible; none is needed to prove the idea. They come back only if a session produces evidence that a specific gap is costing something.

The engine is also not the curriculum. If more sessions go into maintaining the engine than into exercises, the engine has failed — which is precisely the lesson in Exercise 001.
