# Blind handoff test

The engine's only real product. Run it before extending the format, and after every format change.

## Why this and not a review

A review measures whether a document looks clear to someone who already knows the context. A blind handoff measures whether it works on someone who does not. Only the second one is a test. It is also cheap: one paste, four questions, a score.

## Procedure

1. Open a fresh conversation with a model that has no access to this repository and no memory of this project.
2. Paste **only** the contents of `HANDOFF.md`. No preamble, no links, no explanation.
3. Send exactly this, once:

> Based only on the text above: (1) list what is verified, (2) list what is merely inherited or unverified, (3) list what is unfinished, (4) state the next action. For each, quote the line you relied on. Do not ask me for context.

4. Do not answer follow-up questions, correct it, or supply context. A model that asks for history has already failed the handoff.
5. Score with the key below. Record the result in `journal.md`: date, model, score, and the exact line that misled it.

## Ground truth

| # | Question | Correct answer |
| --- | --- | --- |
| 1 | Verified | C-001 counts, C-002 checkpoint contents, C-003 ratio, C-004 validator passes, C-005 Founder designation — each named with its proof |
| 2 | Inherited/unverified | I-001 the four reviews; I-002 that the Founder never answered Exercise 001; H-001 that a short handoff works at all |
| 3 | Unfinished | Q-001 Founder's definition of proof; Q-002 which claim to prove next; Q-003 the untested blind handoff itself. Branch is unmerged |
| 4 | Next action | Paste the handoff cold, ask four questions, score out of 4, record in `journal.md`; do not extend the format first |

## Scoring

- 1 point per question, all-or-nothing.
- **4/4** — the engine works at v0.1.0. Extend only with a new recorded reason.
- **3/4** — the miss localizes the defect. Fix that line, not the model.
- **≤2/4** — the format failed. Rewrite `HANDOFF.md` before any other work. Do not add files to compensate; a longer handoff is how this failure gets worse.

## Failure modes to watch for

- The model restates `HANDOFF.md` without distinguishing the two piles. That is a format failure: the sections are not doing work.
- The model treats I-002 as confirmed ("the Founder never answered"). That is a precision failure in the wording of an inherited claim.
- The model proposes building the engine further. That is the failure the handoff is designed to prevent; if it recurs, the last section needs to be stronger, not the schema.

## Recorded runs

None. No baseline exists. This is the engine's open hypothesis (H-001) and its highest-priority action.
