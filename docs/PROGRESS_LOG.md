# Progress log

## Initial state — 2026-12-14
Status: planning. Evidence: user's Codex onboarding screenshot reports pnpm 10.33.0 installed, MongoDB/API/web started, both type checks passed, homepage and proposal creation/retrieval/cleanup verified, repo unchanged. Environment save/publish not verified. Live payments and email untested due to missing credentials. Earlier GitHub source audit identified issues listed in ARCHITECTURE.md. No v2 implementation, CI setup, tests, screenshots or commits completed by this kit.

## Milestone entry template
- Date / milestone / status:
- Base SHA / branch:
- Scope and decisions:
- Files changed:
- Commands executed and actual results (pass/fail/blocked/skipped):
- Browser screenshots and evidence paths:
- Known issues / risks / deviations:
- Migration/rollback notes:
- Commit SHA / PR URL (only if available):
- Next milestone and approval required:

## M0 · Baseline verified at 840bf91

- Clean integration branch matched GitHub. Node 24.22.3, pnpm 10.33.0, MongoDB ping, API health and Next proxy passed. In an isolated archive of HEAD, both workspaces passed pnpm type-check and build. Existing Browserslist warning.
- Confirmed client pricing, unbound unlock, public private fields, absent viewer identity, duplicate editors, missing age/nickname query, coercive decline, unmanaged timers, simulated contact and unsupported marketing claims. Confetti was hoisted at root.
- Added Playwright config, tests/fixture.cjs, smoke check, CI build steps and before images in docs/evidence/before. CHROMIUM_PATH=/usr/bin/chromium pnpm exec playwright test passed 1/1. Used a synthetic birthday in local storyshare_v2_dev and removed just that inserted record. Captures include entrance transitions. No provider credentials used.
- Inspected birthday WebP, GIF and sampled MP4. Reviewed returned HTML headings of all six reference sites for product hierarchy, invitation discovery and titles. No third-party designs or media incorporated.
- Next implement M1 owner authentication and atomic publication. Legacy owner recovery and live provider checks require separate review.

## M1 · API checkpoint after bb1cbaf
- Replaced insecure checkout and public draft access for v2. See apps/api/src, apps/web/lib/auth.ts, proxy, tests/local.sh and ARCHITECTURE. Sharp validates and re-encodes bounded photos. Added font packages for M2.
- Both pnpm type-check commands passed. pnpm --filter api test passed 4/4 including HMAC, captured amount, substitution, retry, legacy paid/unpaid, isolation and view checks. No screenshots at the API layer. Browser integration follows in M2–M6. Old UI cannot publish against the new contract during this transition.
- Next build the visual system, including accessible answer and audio controls. Live services and legacy ownership remain outside this checkpoint.

## M2 · Visual foundation after ae1a930
Global styles, Frame, Hero, icon, art, registry and first Player and studio compositions. Compared two hero compositions in Playwright at 1440 and 390. See docs/evidence/spike and DESIGN. Temporary preview had excessive height and inactive controls by design at this stage. Next integrate routes, playable demos and shorten the embedded preview.

## M3 · Discovery after M2
Replaced marketing sections and claims with the landing page, Collection, gallery, shared Player, generated local two-voice-choice soundtrack controls and demo routes. Hero arrows change the active preview. Web type-check passed. Captured and inspected discovery and home desktop/mobile in docs/evidence/spike. Refined art margins. Next connect a single studio, then verify interaction paths at M7.
