# Folded and superseded pull requests

## #747: Browser Clerk route

- **State:** folded into the draft integration branch only; not merged to main, archived, or closed.
- **Provenance:** donor head `081d72230fff24bb40aa08862583ec305d7c665f`, current main `bbb71aedb823d89d139081480539f6b013c234ac`, prior integration `b53349e86478cbc2d31e06f32ee717b08b9b5057`, preserving merge `0c9761746020fcdbc4c2ba3366b725a4d9fb1444`.
- **Result:** only `scripts/verify-browser.py` changed; exact donor blob `d2381bbda24c070448c1e6972ee18bd8e88ea058`. The protected verifier change is solely from this pre-existing PR. Assembled-tree desktop and phone Browser journeys and full local `npm run verify` passed; broader Browser and exact hosted acceptance are not yet established.

## #751: Evidence Archive refusal journey

- **State:** folded into the draft only through `a5382ecf4db70290749ae4a92b5c6e3579e945e0`. Donor `6eddfeebed471a82ef617c7cc702e8799c315d52`, previous integration `c45482283c0ce00b2bcd85913d8be41eced70a73`, main `bbb71aedb823d89d139081480539f6b013c234ac`.
- **Result:** seven paths changed; #747's verifier is unchanged, and the ledger kept all prior lines. #734, #740 and #742 ancestry is carried by #751; old snapshots are not all byte-identical to the evolved donor. No #755-only coverage claimed.
- **Verification:** 67 focused tests passed. The entire local mobile verifier passed; exact refusal Chronicle navigation at 320px and 390px remained read-only with XP delta 0. Full local Verify encountered the pre-existing owner-lock assertion seen on main. New exact-head hosted acceptance is not established.

No PRs have been closed, archived, deleted, or declared superseded.

Record each candidate's PR number, exact donor and base SHA, changed-file evidence, integration commit or already-main evidence, verification outcome, and any archive tag. A PR's ancestry becoming reachable is not evidence that every file in its patch survived.
