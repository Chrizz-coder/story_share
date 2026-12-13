# Ready-to-use Codex tasks
Use one task at a time. Select the published story_share environment and the latest v2 branch; do not start each task from stale main. If you cannot attach the kit in Codex, copy it to a local clone and push a docs-only branch first. If file exists, reconcile instead of overwriting.

## Task 0 — bootstrap (first task)
Read AGENTS.md and all v2 docs. Revalidate against repository HEAD and the working cloud setup; report changes since the source audit. Confirm git status and branch. Do not implement product UI or business logic yet. Complete M0: baseline type checks/builds, run local isolated services, add a minimal Playwright harness and synthetic fixtures, capture baseline home/studio/recipient screenshots if browser works, document CI commands and actual results. Update PROGRESS_LOG and PLAN with evidence, not guesses. Report missing browser tools or credentials. Prepare focused commit/PR (draft if available) on v2 branch; never merge or deploy. Stop after M0 and show exact next task and blockers.

## Task 1 — security and compatibility
Read current docs and M0 results. Execute M1 only. Verify source findings, propose legacy entitlement/ownership behavior and wait for owner decision if it changes old public access; implement safe nonbreaking fixes and tests where possible. Use server-owned amount, bound verified order, idempotent fulfillment, access checks, validation, correct birthday fields, explicit renderer and response handling. Test wrong story/order/amount, replay, unauthorized access and legacy fixture with isolated DB and mocks. No live payments, production migration or merge. Update log and prepare PR.

## Task 2 — art direction spike
Execute M2 only. Use DESIGN.md and reference brief to create an original cinematic visual system, original SVG/CSS artwork or approved licensed assets, and working home/studio/recipient representative views. Capture desktop/mobile actual rendered screenshots and review visual composition. Present 2 genuinely distinct hero alternatives if feasible (one theatrical object, one film-frame composition), recommend one. Don't invent assets, don't copy reference sites, don't implement every page yet. Update progress and stop for visual approval.

## Task 3 — homepage + discovery
Execute M3 only using approved M2 visual. Implement responsive homepage, gallery and real demo route, remove fake stats and unrelated testimonials, clarify price, consistent header/footer. Demo fixtures share actual renderer and do not create DB/payment/analytics side effects. Verify links, screenshots and reduced motion. Update log and prepare PR.

## Task 4 — studio + publish
Execute M4 only. Unify creation paths, build stepper and identical renderer preview, safe drafts, mobile preview, field validation, photo/audio controls, payment and share states. Preserve existing links. Use mock and test credentials only. Verify flow, refresh/retry, no unintended payment/unlock, keyboard and responsive UI. Update log/PR.

## Task 5 — core experiences
Execute M5 only. Rebuild birthday and love letter as independent cinematic chapters, original art, reliable state/timer cleanup, controls and reduced motion. Keep existing story behavior via versioned adapter. Real decline without coercion. Run legacy fixture, replay, audio and visual tests. Update log/PR.

## Task 6 — account and support
Execute M6 only. Private dashboard/status and supporting pages; preserve legal content pending owner review. Address ownership recovery, delete confirmation and data retention explicitly; no destructive production changes. Test auth, error states, responsive layout. Update log/PR.

## Task 7 — core release review
Execute M7 only. Run all applicable checks, inspect actual UI, fix release blockers, generate before/after evidence, report exact pass/fail/blocked results, verify isolated test-mode payment if credentials available. Prepare draft PR and preview deployment instructions, no merge/deploy. Distinguish missing live verification. Include rollback and migration plan.

## Task 8 — expanded experiences
Execute M8 then stop for review; use same task pattern for M9. Implement Memory Film first with bounded typed photos/captions/storage, then Date Night and Thank You only after acceptance. Do not list incomplete templates publicly. Test schema/legacy compatibility, preview and real recipient flow, privacy and accessibility. Update log/PR.

## Task 9 — final release review
Execute M10. Verify entire suite, mobile/desktop visuals, auth and payment, compatibility, performance comparison, security, accessibility, docs and changelog. Prepare final PR with known issues, screenshots, actual results and rollback. Never merge or deploy without owner approval.

## Independent review task (use after major PR)
Review the proposed diff against its base as a skeptical senior engineer and QA. Prioritize correctness, unauthorized access, payment integrity, legacy compatibility, privacy, accessibility, test adequacy and actual rendered visuals. Cite file/line and reproduction evidence. Separate pre-existing and introduced issues. Do not change code unless instructed. Report severity and go/no-go recommendation.
