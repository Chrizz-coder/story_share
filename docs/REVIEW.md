# StoryShare 2.0 · Owner review

## What to try

Start the local sandbox described in the README. Open a demo and compare it with the studio preview. Try a birthday with a nickname and age, or a film with two captioned pictures. Save, cancel checkout and recover it through My stories. Simulate a successful payment. Open the link in a fresh browser context, choose a reply where supported and confirm status in the original session.

## Visual evidence

The before and after captures use Chromium with synthetic content. JPGs are for review. Early exploration images under spike include incomplete compositions.

| Surface | Desktop | Mobile |
| --- | --- | --- |
| Before | [Home](evidence/before/home-1440.jpg) · [Editor](evidence/before/studio-1440.jpg) | [Home](evidence/before/home-390.jpg) · [Recipient](evidence/before/birthday-390.jpg) |
| Hero alternatives | [Object](evidence/spike/object-1440.jpg) · [Frame](evidence/spike/frame-1440.jpg) | [Object](evidence/spike/object-390.jpg) · [Frame](evidence/spike/frame-390.jpg) |
| Home | [First screen](evidence/after/home-1440.jpg) · [Full](evidence/after/full-1440.jpg) | [First screen](evidence/after/home-390.jpg) · [Full](evidence/after/full-390.jpg) |
| Gallery | [Desktop](evidence/after/gallery-1440.jpg) | [Mobile](evidence/after/gallery-390.jpg) |
| Studio | [Selection](evidence/after/studio-1440.jpg) · [Photo](evidence/after/personalize-1440.jpg) | [Selection](evidence/after/studio-390.jpg) · [Photo](evidence/after/personalize-390.jpg) |
| Checkout | [Price](evidence/after/checkout-1440.jpg) · [Retry](evidence/after/retry-1440.jpg) | [Price](evidence/after/checkout-390.jpg) · [Retry](evidence/after/retry-390.jpg) |
| The Sealed Letter | [Desktop](evidence/after/romantic-1440.jpg) | [Mobile](evidence/after/romantic-390.jpg) |
| The Midnight Wish | [Desktop](evidence/after/birthday-1440.jpg) | [Mobile](evidence/after/birthday-390.jpg) · [Wish](evidence/after/birthday-letter-390.jpg) |
| Our Little Universe | [Desktop](evidence/after/memory-1440.jpg) · [Frame](evidence/after/film-1440.jpg) | [Mobile](evidence/after/memory-390.jpg) |
| An Invitation | [Desktop](evidence/after/invitation-1440.jpg) · [Ticket](evidence/after/ticket-1440.jpg) | [Mobile](evidence/after/invitation-390.jpg) |
| A Quiet Thank You | [Desktop](evidence/after/thanks-1440.jpg) | [Mobile](evidence/after/thanks-390.jpg) |
| My stories | [Desktop](evidence/after/dashboard-1440.jpg) | [Mobile](evidence/after/dashboard-390.jpg) |

Additional 320px and 768px screens and supporting pages are in [the evidence directory](evidence/after).

## Local verification

- Both workspaces passed TypeScript checks and production builds. The compiled API also returned health and GraphQL responses on an isolated port with local test MongoDB.
- The frozen installation, root Oxlint script and production dependency audit passed. The audit reported no known vulnerabilities. A separate exploratory React and JSX accessibility lint pass flagged synchronous effect updates, semantic element choices, delegated menu events and a redundant photo description for manual review.
- All 20 Chromium tests passed. They exercise simulated publication for all five stories, preview, demo isolation, cancellation, retry, legacy links, keyboard input, reduced motion and error recovery. Layout checks covered 16 routes at 1440, 768, 390 and 320 pixels. The 390px axe scans found no violations under the selected WCAG 2.0 and 2.1 A and AA tags. The five mobile opening scenes passed the visual regression threshold.
- Nine API tests passed. Coverage includes owner isolation, incorrect prices, payment signatures and capture, concurrent retries, a lost callback, late fulfillment, media bounds, private replies and synthetic paid and unpaid legacy records. The Razorpay SDK resources used for the recovery test were in-memory doubles.
- The final reply privacy change was checked with an additional targeted run of both affected journeys. A dropped response after a decline can be retried in the same player. Another visitor gets the same error for either choice.
- The walkthrough uses ephemeral NextAuth accounts and simulated checkout. New links allow the first reply from anyone with the link. Drafts are saved explicitly at review, then become read-only when checkout starts. The test account is temporary. Do not enter real personal information.

### Homepage performance

| Measurement | Original | Candidate |
| --- | ---: | ---: |
| First contentful paint | 532 ms | 516 ms |
| Largest contentful paint | 532 ms | 764 ms |
| Cumulative layout shift | 0.0058 | 0.0050 |
| Resource transfer excluding HTML | 178 KiB | 375 KiB |
| Next.js first-load JavaScript estimate | 90.7 kB | 113 kB |

The browser rows are medians of three fresh Chromium contexts per production build, at 390 × 844 with reduced motion. Both used loopback, no throttling, blocked external requests and a 2.3-second observation window after load. The first illustrated version transferred 883 KiB. Responsive images cut that by 58%. Transfer and largest paint still increased against the original. Server image caching, bandwidth, device pixel ratio and slower devices can materially change these numbers. No field measurements or INP results are available.

## Before launch

- Validate actual Google sign-in, hosted Razorpay test payments, callbacks, interruption recovery, refunds and provider reconciliation. Rehearse with an isolated deployment and owner-approved credentials. The local payment simulation cannot establish provider behavior. The API accepts either key mode. Use test keys for verification. See [deployment](DEPLOYMENT.md).
- Historical ownership recovery is outside the prototype scope. Legacy identifiers preserve the earlier visibility policy, including unpaid links. The old status route now leads to the private dashboard, which cannot assign anonymous legacy stories. Do not migrate entitlements without specific approval.
- Confirm policy text, image and reply retention, support contact and whether email delivery is required. Existing policy files were left intact. There is no live email in this flow.
- Review per-user quotas, aggregate GraphQL costs, private log handling, mobile Safari, assistive technology, real-device audio and network performance before release. The local Chromium checks do not replace these.
- Use the [compatibility and rollback plan](ARCHITECTURE.md). Never roll an unrestricted legacy reader over v2 records.
