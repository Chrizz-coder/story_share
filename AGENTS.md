# StoryShare 2.0 — agent operating instructions

## Mission
Build an original, cinematic, mobile-first digital gifting studio. Read `docs/PRODUCT.md`, `docs/DESIGN.md`, `docs/ARCHITECTURE.md`, `docs/PLAN.md`, `docs/TEST_PLAN.md`, `docs/PROGRESS_LOG.md` and `reference/STORYSHARE_REFERENCES.md` before implementation. The documents are the proposed v2 product contract; update them when a verified constraint requires a decision. Preserve already-issued recipient links and paid entitlements.

## Operating procedure
- Inspect git status, branch, current HEAD, existing instructions and latest progress first. Never overwrite unrelated work. Work on a dedicated v2 integration branch or a milestone branch based on it; do not push to main, merge or deploy production without explicit approval.
- Execute only the requested milestone. Reproduce baseline failures, identify scope, implement small coherent changes, run relevant checks, inspect the actual UI, repair regressions, record evidence, then prepare a focused commit/PR. Do not start the next milestone automatically unless explicitly asked. If remote writes are unavailable, report the diff and let the user use the Codex commit/PR control.
- Keep Next.js App Router, React, TypeScript, CSS Modules, Framer Motion, pnpm and existing API stack unless evidence justifies a change. Inspect current lockfile and scripts before installing. Declare every dependency in the right workspace, pin via lockfile, avoid unnecessary framework migration.
- Test with isolated database, synthetic names/photos, fake email or test inbox, and test-mode Razorpay only. Never copy secrets into code, logs, screenshots, URLs or docs. Do not access production customer data. No paid service, account change, destructive migration, production deploy, or irreversible operation without approval.
- No fabricated testimonials, usage numbers, test results, screenshots, PR URLs or benchmark claims. Do not label a feature available until its full path works. No inaccessible controls, forced romantic acceptance, automatic audio or misleading pricing.
- Preserve public URL compatibility. New story versions must coexist with existing stories; use additive changes first, dry-run migration on fixtures, document rollback. Security and privacy fixes take precedence over polish. Any policy or data-retention change requires owner review.
- Use `pnpm --filter web type-check`, `pnpm --filter api type-check`, `pnpm --filter web build`, `pnpm --filter api build` after verifying scripts. Run added lint, unit/integration, and Playwright commands as documented. Distinguish executed pass/fail from skipped or blocked. Do not weaken tests to pass.
- Browser inspect desktop 1440x900, mobile 390x844, narrow 320px, tablet 768px; test keyboard, reduced motion, and error states. Use deterministic fixtures. Screenshots must contain synthetic data only. Do not commit raw traces with secrets or huge media.
- Update `docs/PROGRESS_LOG.md` each milestone with scope, commands, results, screenshots/artifact paths, known limitations, next action and commit/PR reference when available. Commit related changes together. Update `CHANGELOG.md` for user-visible changes only.

## Definition of done
Milestone acceptance criteria met; tests and screenshots actually captured where applicable; no new regressions or known critical security issue; docs current; PR summary lists changes, test results, blockers and rollback notes. A blocked check is not a pass. Keep production approval with the owner.
