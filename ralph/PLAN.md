# Alpha-1 Ralph integration plan

One working branch and one draft PR to `main`. Every imported change must be named, provenance-preserving, free of prohibited content, and verified on the assembled tree.

| Rank | State | Task | Acceptance test |
|---|---|---|---|
| 1 | DONE | Map every open PR into current stacks | [`STACKS.tsv`](STACKS.tsv) captures 522 live PRs, 430 with open-PR parents, every exact head/base and all returned checks |
| 2 | DONE | Compare every disclosed PR against #755 and `main` | [`VERDICTS.tsv`](VERDICTS.tsv) has 522 mode/blob comparisons; files that differ remain review-required, not declared absent |
| 3 | DONE | Fold #747 into the draft only | Exact donor verifier blob preserved in `0c976174`; local desktop/phone and full Verify passed. Broader Browser and exact-head hosted checks remain a merge prerequisite |
| 4 | NEEDS-FOUNDER | Fold #755; verify reported #734/#740/#742/#750/#751/#753/#754 coverage | Whole donor includes a credential-handling change in `scripts/verify-quest-board.py` and a ledger conflict; see Pass 0005 and `NEEDS_FOUNDER.md` |
| 4a | DONE | Fold pre-existing #751 as the narrower Evidence Archive donor, draft only | Preserving merge `a5382ecf`; #747 and Founder ledger retained; 67 focused tests and mobile verifier passed. Full local Verify hit the known owner-lock failure; exact-head hosted verification required |
| 5 | TODO | Fold #755 children #758→#773, #761→#764→#765→#767, #763, #774 | Fold each actual stack in a separate pass; confirm the assembled result after each donor |
| 6 | TODO | Fold the actual #752/#756/#757/#759 genealogy | Verify the live base graph and ensure no protected signing, credentials, or funds behavior is changed |
| 7 | TODO | Resolve #762→#769→#770 vs #771→#778 | Retain only compatible verified coverage; defer anything that changes Founder authority, signing or permissions |
| 8 | TODO | Resolve #736→#738→#741→#745 | Verify dependencies and isolate any protected-content overlap before folding |
| 9 | TODO | Merge, archive proven donors, and retire reachable refs | Exact-head checks pass or identical failure is proven; verify no deployment side effect; archive first; delete only refs entirely reachable from main |
| 10 | TODO | Build highest unblocked MMORPG ledger gate | After consolidation, one player-facing capability with a new test and verifiable gate evidence |
