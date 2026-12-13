# Testing and release gates
Use current pnpm 10.33.0 and existing startup scripts; confirm root/workspace scripts. Baseline onboarding report is not a complete test run. Add Playwright as a dev dependency in appropriate workspace, install browsers in setup/CI, use local test DB, mock gateway/email, isolated fixtures and a deterministic seed/cleanup. Add a real lint script if missing; don't say lint passed until executed.

| ID | Test | Expected |
|---|---|---|
| T01 | Both TypeScript checks and builds | Exit 0, failures documented |
| T02 | Home/gallery/demo at 320,390,768,1440px | No overflow, working nav/CTAs, no new console errors |
| T03 | Birthday wizard + photo + age/nickname | Valid data reflected in true preview; back retains inputs |
| T04 | Romantic wizard | Create, preview, publish via mock and open recipient fixture |
| T05 | Draft or another creator's story/status | No unauthorized access; owner preview works |
| T06 | Payment order price and entitlement | Server-owned amount; wrong owner/story/order/amount/signature rejected, replay idempotent |
| T07 | Payment success/cancel/failure/pending/retry | Accurate states, no premature unlock or duplicate charge |
| T08 | Published recipient link and legacy fixture | Works without login, old links resolve correctly |
| T09 | Romantic yes/no | Each usable by keyboard/touch, response mutation once; decline genuine |
| T10 | Birthday stages + replay | Name, photo, age, nickname; clean timers, no repeat analytics inflation |
| T11 | Audio/reduced motion | No audio before gesture; mute/pause and motion fallback |
| T12 | Invalid/expired/unpublished link | Clear error; no personal data disclosure |
| T13 | Private dashboard/status | Auth boundaries, correct views/response, delete confirmation |
| T14 | Memory Film and date/thanks | Validate photo count/captions/date; all real end-to-end paths |
| T15 | Keyboard/contrast | Focus visible, logical order, accessible names, axe checks, manual review |
| T16 | Performance | Compare baseline and v2 with same conditions; aim LCP <=2.5s, CLS <=0.1, INP <=200ms field targets, not guarantees; report lab vs field clearly |
| T17 | Visual regression | Approved stable screenshots; animation disabled in snapshots, no blind snapshot update |
| T18 | Email | Mock/test inbox only; report live email unverified |

## CI proposal
On PR: frozen lockfile install; type checks, lint once configured, builds, unit/integration, Playwright Chromium desktop/mobile, upload test report/screenshots on failure. Include WebKit smoke and keyboard checks before release if environment supports. Run database as isolated service. Do not expose secrets to untrusted fork PRs. Use deterministic mocks for ordinary CI, separate manual test-mode Razorpay verification. Tests against prod prohibited. Use `pnpm --filter web type-check`, `pnpm --filter api type-check`, `pnpm --filter web build`, `pnpm --filter api build`; add and document real test commands in M0. No invented command results.

## Visual evidence
Capture actual before/after 1440x900 and 390x844 home, studio, two recipient chapters, checkout states; test 768 and 320. Use synthetic data. Store small approved baseline snapshots in test folder; CI artifact for large screenshots, videos, traces. Do not commit personal data. Include screenshot links/paths only if they actually exist. Browser availability is a prerequisite; install permitted browsers or mark blocked. Release blocker: critical security, failed core flows, missing entitlement checks, inaccessible decline, broken legacy links, or payment verification not completed in test mode. Live payment/email still need owner-controlled go-live validation.

Use CHROMIUM_PATH=/usr/bin/chromium pnpm exec playwright test with isolated local services. Omit CHROMIUM_PATH for Playwright-managed Chromium.
