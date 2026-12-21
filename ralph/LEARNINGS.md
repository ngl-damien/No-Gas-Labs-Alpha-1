# Ralph learnings

- PR base names, commit ancestry, file equivalence, and exact-head check status are four different kinds of evidence.
- The seed list is not the repository census. Before this lane was opened, the paginated API returned 521 open PRs; Git returned 1,107 remote heads.
- A `main` merge can have an out-of-scope deployment effect. The existing Pages workflow has a main-push deploy job on game paths; the live Render service appears in the Founder device checkpoint. Do not infer either platform's current automatic-publish settings from the checkpoint.
- A local test result is not a hosted check, and a PR head result is not proof of the assembled integration tree.
- Live PR genealogy corrected the seed: #756 is rooted on `main`, with #757 and #759 beneath it. #752 is an independent root.
- Use a new destination for each portable preflight receipt. Overwriting an existing receipt is deliberately blocked with `EEXIST`.
- `git diff` equality on a PR's exact touched paths establishes matching outcomes, not ownership, ancestry, verified closure, or safety of the larger proposal.
- #747 corrected the failing local desktop and phone Clerk journey without changing product code. Preserve the difference between that targeted result, the broad Browser suite, and Android acceptance.
- A larger donor can duplicate a safe file while introducing an out-of-scope change elsewhere; compare its entire tree and history before importing it.
- Android job red is not one failure signature: `c45482283` failed APK installation with a broken Package Manager pipe and zero tests; exact main reached named instrumented assertions.

## Verification baseline note

The full verifier aggregates stages; green standalone tests do not imply green `npm run verify`. The Pass 0001 institutional snapshot run failed an owner-lock rewrite case on a records-only branch. A separate local run of exact `main` at `bbb71aedb823d89d139081480539f6b013c234ac` reproduced that same test failure. Retain the full-verifier failure and do not adjust the protected test or signing code.
