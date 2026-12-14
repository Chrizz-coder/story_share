# Testing and release gates
Use pnpm 10.33.0 with an isolated local database and simulated payments. The table lists release goals. See [verification commands](#executable-verification-on-this-branch) and [recorded local results](REVIEW.md#local-verification) for the scope of this candidate.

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

## Executable verification on this branch

Start local MongoDB, install the frozen lockfile and run the following from the root. Run the web build before starting the dev server, or build a clean copy so the two processes do not write the same .next directory.

```sh
pnpm lint
pnpm --filter web type-check
pnpm --filter api type-check
pnpm --filter web build
pnpm --filter api build
pnpm --filter api test
pnpm audit --prod
pnpm exec playwright install chromium
bash tests/local.sh
```

In a second terminal run `pnpm exec playwright test`. With system Chromium use `CHROMIUM_PATH=/usr/bin/chromium pnpm exec playwright test`. Add `EVIDENCE=1` to regenerate review JPEGs in docs/evidence/after, then inspect before staging. The smoke check hits the frontend GraphQL proxy. The journey suite uses a fresh test account, synthetic uploads and simulated payment for each template. The viewport suite checks overflow, rendering and console errors, with axe WCAG A/AA tags on 390px routes. It reports development paint timings only. Browser journeys leave synthetic publications in the isolated local database. API contract tests create and drop only a random storyshare_test_ database on loopback.

The pull request workflow installs a disposable Mongo service and runs Oxlint, types, builds, API tests and Chromium. The root lint script applies Oxlint's default checks with zero warnings allowed to the application, API, test and Playwright sources. Cross-browser sign-off, field performance and real provider behavior still require independent verification.

The separate legacy browser check inserts a single synthetic paid birthday into the helper database, follows the original URL, checks the candle and recipient copy, verifies the paid and accepted flags and deletes that exact fixture. The visual test compares 390px demo openings against independently inspected JPEGs in tests/visual. It checks the mean absolute channel difference on downsampled RGB (under 4 out of 255). This catches large composition and asset regressions, and is less sensitive to minor font changes. Update baseline files only after image review. No email or external payment API is needed for these tests.

The offline payment adapter test replaces the Razorpay SDK's order and payment resources in the test process. It verifies that an authorized payment and an incorrect capture cannot publish. A matching capture recovers a lost callback and a delayed signed callback returns the existing link. Hosted checkout, webhook reconciliation and refund handling require a separate provider rehearsal before launch.

The letter journey sends a decline, verifies the API accepted it and drops the acknowledgement before it reaches the player. On retry, the same player must show the saved decline. The API suite also verifies that changing the choice fails and that a second visitor receives identical errors for either choice on a previously answered link.
