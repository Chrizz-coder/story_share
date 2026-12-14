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

## M4 · Unified studio after b16dc35
Replaced both creators with app/proposal/create and a /create redirect, added Account, Checkout and Share. Explicit server draft save at review, tab recovery during sign-in, bounded client compression, payment retry and mobile dialog. Web type-check passed. Playwright screenshots in docs/evidence/spike/editor-*. Next verify publication and answer flows after M5–M6. Google and hosted checkout unverified.

## M5 · Core recipient implementation
Player and /p/[id] now share the demo scenes, add gesture sound, burst, candle, paper reveal, symmetric choices, replay, retry and session deduplication. Removed the old forced-choice components, duplicate audio and unsupported plan UI. Next replace legacy public dashboard, verify all M4–M6 paths together. Demo entry screenshots in spike. Full chapter checks pending M7.

## M6 · Dashboard and secondary pages
Private My stories route, payment recovery, saved previews, draft deletion confirmation, account controls, status redirect, secondary pages and policy styling implemented. Kept legal Markdown unchanged. Mailto replaces the simulated contact form. Web type-check passed. No email was sent. Next run M7 browser, API, build and screenshot checks. Legacy status remains unowned and is not assigned to new accounts.

## M7 · Core checkpoint after b16dc35
- Both workspace type checks and builds passed in an isolated source copy. Chromium on local dev servers verified both full journeys, reduced motion, keyboard gift opening, audio toggle, photo upload, sign-in, simulated cancellation/retry, link copy, response, view deduplication, dashboard, refresh/edit/delete and offline retry. Tests ran in batches. Fixed a hover movement, ambiguous form selectors and initially invisible pre-hydration player content. Re-ran failed draft and publication checks successfully.
- Four viewport sweeps passed including axe WCAG A/AA subset at 390. Reviewed screenshots of both layouts and form states. Replace early player captures with post-fix ones under docs/evidence/after at M10. No hosted credentials or live provider testing.
- Dependency audit reported 7 critical findings including Next 14, MongoDB driver and authentication. Next test security updates before expanding. No production approval.

### M7 dependency hardening
A production dependency audit motivated upgrading Next.js to 15.5.29 and NextAuth to 4.24.15, MongoDB driver via Mongoose 9, Apollo Server 6 with Express 4 adapter and GraphQL 17, Sharp and related packages. Kept development scripts. Apollo failed startup with mixed CommonJS/ESM GraphQL types. Switched API to ES modules and confirmed /graphql hello and all 4 API tests. pnpm audit --prod now reports no known vulnerabilities. Recheck clean builds and browser journeys on final lockfile. Requires Node >=22.18.

## M8 · Memory Film after f437c6e
Both core publication journeys passed on updated dependencies. Added Film, registry art, server schema and 1–6 photo validation, captions, previous/next controls, opt-in autoplay and closing note. pnpm --filter api test passed 5/5 including six-photo boundary, web type-check passed, Chromium publish memory passed with two uploads, captions, previous, autoplay and published replay. See docs/evidence/after/film-1440.jpg. Next add invitation and thank-you.

## M9 · Invitations and gratitude after 029dc34
Added the ticket and folded card to the registry, Studio, recipient, server fields and validators. Date/time is wall time at the venue, without booking. Thank-you has no answer path. Web type-check and six API tests passed. Both Chromium journeys passed including payment retry, saved content, ticket time, positive reply and private status. See docs/evidence/after/ticket-1440.jpg. Next run M10 across all five.

## M10 · Verification after 4de14d5
- Clean source copy with the workspace installation. pnpm --filter web type-check, pnpm --filter api type-check, pnpm --filter web build and pnpm --filter api build all exited 0. Frozen offline install passed. pnpm audit --prod reported no known vulnerabilities. pnpm --filter api test passed 8/8, now including concurrent order/fulfillment, expired identity proofs, link reply idempotency and post-checkout edit denial.
- Refined mobile dashboard, gallery hierarchy and small player spacing. Added no-index and referrer headers, CI browser execution, visual sweeps, demo isolation checks and review notes. Screenshots in docs/evidence/after. Next finish browser and performance review, then prepare the cumulative draft for owner review.

### M10 · Local review evidence after ca16558

- The initial screenshot sweep changed image loading attributes during hydration and failed three viewport checks. The harness now waits for the session response, scrolls lazy images into view and awaits decoding without changing attributes. Console and overflow assertions remain in place. `CHROMIUM_PATH=/usr/bin/chromium EVIDENCE=1 pnpm exec playwright test` passed 20/20. This includes the old birthday URL, private dashboard, all five new publication journeys and demos, four viewport sweeps and five visual comparisons. See [before and after images](REVIEW.md#visual-evidence).
- Measured the original and candidate production builds on loopback with fresh mobile Chromium contexts. The first illustrated homepage transferred 883 KiB. Next.js now resizes public artwork for Hero, Collection, Studio and My stories. Transfer fell to 375 KiB against 178 KiB originally. Median largest paint rose from 532 to 764 ms. See [method and measurements](REVIEW.md#homepage-performance). Fixed a stretched mobile dashboard thumbnail and added a square proportion check. Captured checkout and cancellation screens.
- Added Oxlint and the root lint command to the pull request workflow. Removed unused legal page icon props without editing the policy copy. The frozen offline install, lint and production audit passed. The package manager skipped dependency install scripts for esbuild and @apollo/protobufjs. The builds work without enabling them. Separately reviewed optional React and JSX accessibility rules. Their suggestions are recorded in REVIEW.
- `pnpm --filter api test` passed 9/9 with a new offline Razorpay recovery scenario. The compiled API returned a healthy response and GraphQL hello against local test MongoDB. No provider traffic, customer data, real payments or email were involved in these tests.
- Integration history includes bb1cbaf for M0, ae1a930 for M1, b16dc35 for M2–M3, bfcac90 for M4–M7, f437c6e for dependency hardening, 029dc34 for M8, 4de14d5 for M9 and ca16558 for the first M10 test pass. See the draft PR for cumulative changes and the final revision.
- Commit 09e19da includes responsive artwork, thumbnail checks, lint and checkout recovery tests. During the final review we found that the old retry behavior let a second visitor infer an earlier reply. Commit 932a9a5 binds the first reply and subsequent retries to a random, private ID in the player. The two affected browser journeys passed again, including a lost acknowledgement after a real local decline. The first targeted run matched the Next.js route announcer as well as the error alert. Scoping the assertion to the main player fixed the test. Both builds, both type checks, lint and all nine API checks passed after the fix.
- Next review the draft and [launch gates](REVIEW.md#before-launch). Rehearse Google and Razorpay with isolated test credentials, review pending legacy orders and privacy decisions, and validate rollback with synthetic mixed records before any release. Merge, production deployment and changes to historical entitlements remain unapproved.

## 2026-12-14 · Prototype deployment compatibility · [PR #3](https://github.com/Chrizz-coder/story_share/pull/3)

- Started at 041f9e1 on redesign/storyshare-v2. Fetched and incorporated origin/main (9fc9816) into this branch in c7865d5. The main-only merge had no source delta. Audited tracked environment references on both revisions and checked the existing Render service's repo, branch, root, commands and key names. Render already lists STORY_PROXY_SECRET. Values were not read. No dashboard edits or production deploy.
- Updated AGENTS.md for a personal prototype, [deployment instructions](DEPLOYMENT.md), both workspace .env.example files, Render's shared-secret declaration and Node 24 selection. Kept the deployment commands. Tightened CORS, handled Render's proxy hop, removed connection string diagnostics and aligned GraphQL fallback routing. Enabled both Razorpay key types with the same order, owner, capture and retry checks. A misconfigured local simulation now fails closed.
- Node 24.22.3 and Corepack pnpm 10.33.0. Lint, both type-check scripts, frozen install and builds passed. Used a clean source copy for the existing Render and Vercel commands. Ran node dist/index.js and next start against a fresh local MongoDB. Verified /health, home, gallery, studio, Google-only provider and callback with placeholders, exact CORS, no-origin proxy, API_URL precedence, signed session, owner-only save/read and unsigned denial. The first run exposed a masked authentication error. Added UNAUTHENTICATED and reran successfully.
- pnpm --filter api test passed 11/11, including offline SDK mocks for both key formats. Chromium verified all five simulated publishing journeys, sharing, preview, demos, dashboard, retry and legacy fixture. A dev API restart during the auth fix interrupted the first Memory Film save with a 502. The stable rerun of that journey and the new CORS/auth smoke test passed 2/2. See PR checks for the complete browser matrix.
- No live payment, email, private data access or migration. Before release verify the matching shared secret, Google redirect, hosted test checkout and MongoDB network access. Keep the API and web versions paired. Production approval remains with the owner.

## 2026-12-14 · Render build fix after PR #3

- Based on main at `94337f9`. Render failed while trying to unlink `/usr/bin/pnpm` on a read-only filesystem. Updated the blueprint and [deployment guide](DEPLOYMENT.md#render-graphql-api) to invoke pnpm directly through Corepack.
- Ran `corepack pnpm install --frozen-lockfile && corepack pnpm build` from the configured `apps/api` root in a clean local copy with NODE_ENV=production, Node 24.22.3 and pnpm 10.33.0. The build and `node --check dist/index.js` passed. Checksums confirmed the lockfile and installed pnpm executable were unchanged.
- Compared the parsed blueprint with main. Only buildCommand changed. All 11 environment entries, root and start command are unchanged. Render still listed the old build command at review time. Confirm the dashboard matches the blueprint before retrying deployment. No hosted settings changed or deployment triggered by this check.
