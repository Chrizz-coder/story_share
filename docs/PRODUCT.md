# Product contract — StoryShare: Moments in Motion
Status: proposed v2 specification, based on repo audit and owner-selected cinematic/expanded scope. No implementation or launch claim.

## Product identity
StoryShare is an interactive digital gifting studio, not a proposal generator or social network. Tagline: Make a moment. Leave a memory. Core promise: turn words, photos and music into a personal, interactive short story in minutes. Target: friends, couples, students and families, primarily on mobile. Recipient needs no account.

## Core journey
Explore real playable demo → choose occasion → personalize → preview the identical recipient renderer → authenticate when necessary → publish with clear pricing → copy/share link → recipient opens and controls experience → creator sees private status. Draft previews must not be publicly shareable or counted as recipient engagement. Free preview; existing Rs 29 per published story is the working price, not a newly approved pricing policy. Show exact price and scope before checkout; no subscription or upsells by default.

## Feature decisions
| Feature | Decision | Reason |
|---|---|---|
| Birthday and romantic | Rebuild | Working core, preserve existing stories |
| Separate /create and /proposal/create | Unify | Duplicate/conflicting functionality; retain redirect and compatibility |
| Generic themes, hardcoded statistics, unrelated testimonials | Retire | Misleading or weak product identity |
| Evasive No button | Replace | Accept and decline must be genuinely available; playful motion is optional and nonblocking |
| Public status with predictable access | Redesign | Owner-only status, avoid exposing recipient information |
| Placeholder marriage/date/custom categories | Hide until complete | Never advertise unavailable experiences; keep legacy renderer compatibility |
| Photo/music | Retain and improve | Personalization; validate, optimize, consent, licensed music and mute controls |
| Sender account dashboard | Build after core | Drafts, published stories, copy link, permitted edit/delete and access recovery |
| Memory Film | Build in expanded release | 1–6 photos, captions, optional soundtrack, final letter |
| Date Night | Build in expanded release | Invitation with date/time/location text, accept/decline, no booking integration |
| Thank You | Build after expanded foundation | Short personal note, optional photo; no forced response |
| Social feed, chat, follows, leaderboards, AI text generation, subscription, full drag-drop editor | Defer | Not needed for product promise |

## Experience scripts
**Love Letter / The Sealed Letter:** title card with recipient name → tap wax seal → envelope opens → 2–3 sender-controlled chapters (continue/skip) → optional question → clear yes/no or no response → personal note and optional photo. Decline is respectful; no repeated prompts. Existing accepted stories retain accepted state.
**Birthday / The Midnight Wish:** illustrated gift scene → tap to unwrap → short celebration → optional candle/wish interaction with tap alternative → personalized birthday card with photo/name/age/nickname → replay (no extra analytics mutation). Avoid microphone permission and autoplay.
**Memory Film / Our Little Universe:** cinematic opening title → 1–6 photo frames with short captions, manual previous/next and optional auto-play → final letter → replay. No face processing or third-party upload without approval.
**Date Night / An Invitation:** ticket opens → date/time/location and personal note → optional yes/no → private creator status. Use explicit timezone or clearly formatted local time; no real reservations.
**Thank You / A Quiet Thank You:** folded note → message reveal → optional photo → simple finish. No response required.

## Success metrics (instrument only after privacy review)
Demo-to-create, creator completion, checkout success, recipient open/replay, errors. Track aggregate events without storing message/photo content in telemetry. No claim about current conversions; establish baseline and compare after launch. Separate release gates: core v2 first, expanded experiences after stabilization.
