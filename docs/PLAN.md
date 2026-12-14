# Milestones and release sequence
M0–M10 have a local review candidate on the integration branch. The table records the original plan. See the review checkpoint below for completed work and pending owner decisions.

| ID | Scope | Acceptance / checkpoint |
|---|---|---|
| M0 | Documentation, audit, baseline | Verify published environment, branch, build and type checks; add Playwright harness, fixtures, baseline screenshots and CI plan. Report existing failures separately. No product logic changes. |
| M1 | Payment, access, validation, compatibility | Server-owned pricing, correct story entitlement, ownership, public/preview separation, response and age/nickname fixes; negative integration tests; legacy fixtures pass. Obtain approval for legacy access policy. |
| M2 | Brand foundation and visual spike | Tokens, fonts, original hero asset, motion primitives; home/studio/recipient sample screenshots at mobile and desktop. Owner chooses final visual execution before mass rollout. |
| M3 | Home and experience discovery | Homepage, real gallery/demos, honest copy, transparent price, nav/footer; mobile/desktop visual review. |
| M4 | Studio and publishing | Canonical wizard, real shared renderer preview, validated fields, responsive state, payment UI and share fallback; legacy creator route compatibility. |
| M5 | Romantic and birthday | Original chapter choreography, real decline, controls, photo/age/nickname, replay, reduced motion. Existing links pass fixture tests. |
| M6 | Dashboard, status, secondary pages | Private story management, clear status and recovery, legal/contact/thank-you consistency; auth tests and owner review. |
| M7 | Core release candidate | Regression, accessibility, visual tests, performance, mock and test-mode payment checks, PR preview and owner review. Deploy core only if approved; no live payments claim without real verification. |
| M8 | Memory Film | Multi-photo schema and bounded storage; caption editor, preview, playback, fixture and privacy checks. |
| M9 | Date Night + Thank You | Explicit time/timezone, real RSVP, no response required for thank-you, complete full flows before gallery exposure. |
| M10 | Expanded release candidate | Full test matrix, compatibility and performance, documentation, final draft PR, rollback plan, preview approval. |

## PR workflow
1. Confirm base and working branch. A docs-only setup PR can be created first and merged by owner, or start integration branch with docs committed. Use `git status` and verify branch before commits. Cloud task may offer commit/PR control instead of shell push; use the supported control. No force-push, no direct main changes. 2. For each milestone, update plan/log and include meaningful commit. 3. Create focused PR into v2 integration branch (or update cumulative draft PR to main). Review the diff and CI; do not merge to main automatically. 4. Preview deploy with test services only; disable production keys on previews. 5. Owner approves merge and production deployment separately. Save rollback SHA and migration notes; rollback must not corrupt new data.

## Scope control
New feature ideas go to backlog, not current milestone. Block on missing credentials, irreversible change, incompatible legacy entitlement, or unresolved data policy; continue independent safe UI work if possible. Never bypass tests or weaken authentication for convenience. Core first, expanded second.

## Review checkpoint

| Work | Local implementation | Owner gate |
| --- | --- | --- |
| M0–M1 | Baseline, test harness, owner-scoped drafts, order binding and compatibility adapter | Confirm legacy policy and provider reconciliation |
| M2–M6 | Brand, discovery, studio, player, dashboard and secondary pages | Review visual evidence and legal consistency |
| M7 | Core simulated publication checkpoint at bfcac90, dependency follow-up f437c6e | Review Google and test gateway credentials in an isolated environment |
| M8–M9 | Film at 029dc34, invitation and gratitude at 4de14d5 | Review media and event handling |
| M10 | See REVIEW.md and PROGRESS_LOG.md for executed evidence | Merge and production remain separate approvals |
