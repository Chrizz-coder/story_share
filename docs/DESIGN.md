# Cinematic design specification
## Art direction: Moments in Motion
Premium, human, intimate; reference film title cards, editorial photography, theatrical lighting, handmade objects. Avoid generic SaaS gradients, glass cards everywhere, emoji wallpaper, infinite motion, overused bento layout, fake social proof. Distinctiveness comes from original illustrated hero objects, composition, typography and recipient choreography.

## Tokens
| Token | Value | Use |
|---|---|---|
| --bg | #110D17 | Midnight canvas |
| --surface | #21182B | Raised panels |
| --accent | #D9B88F | Champagne CTA/ornament |
| --text | #F8EFE3 | Primary text |
| --muted | #B3A4BD | Secondary text |
| --rose | #763B50 | Decorative accent, not small text on dark |
| --focus | #F4C98C | Focus ring |
| --error | #FF9DAD | Error on dark |
| --success | #A8D8B1 | Success on dark |
Use dark ink on champagne buttons. Check actual text contrast at WCAG AA; do not assume tokens alone pass. Use Bodoni Moda or comparable licensed self-hosted serif for display, DM Sans or comparable sans for body; fallback Georgia and system-ui. Do not download fonts without license/provenance. Fluid heading clamp(2.5rem, 6vw, 5.5rem); body 16–18px, 1.5 line-height; readable form labels and error text. Spacing: 4/8/12/16/24/32/48/64/96px. Max content 1200px. Radius 8/16/24px; buttons may be pill. 44px target size where practical; visible focus ring.

## Page requirements
**Home /** — header wordmark, Experiences, How it works, sign-in, primary Create. Hero: left editorial text 'Some feelings deserve more than a text.' / supporting copy 'Turn your words and memories into a little film, made just for them.' / Create a moment and Watch a demo; right original illuminated sealed envelope, ribbon and film frame composition. On mobile text first, artwork below. Add two playable existing template trailers, 3-step how-it-works, transparent pricing, FAQ, final CTA and legal footer. No inflated stats or fake testimonials. Use HTML text, not text baked into art.
**/experiences (new)** — editorial gallery; real visual thumbnails, brief duration and available features, preview and use actions. Show only working templates. /demo/[template] uses fixed fictional story data and same recipient renderer, no real records or payment.
**/proposal/create (canonical studio)** — responsive split editor with stepper and phone-sized live preview; choose → personalize → style/audio → review → publish. On mobile form-first with preview toggle. Validate names, message length and photo size/type; accessible inline errors; preserve data on back navigation; explicit save. Preview recipient chapters, not a static approximation. /create redirects after compatibility check.
**/p/[id]** — full viewport responsive chapter player; no distracting global nav, optional tiny brand link after finale; tap to start sound, mute, skip, replay, next/previous where applicable; readable without animation. Stage components use shared primitives; no endless confetti or forced interaction. Loading/not-found/expired/unpublished pages clear and nonleaking. Existing links continue working.
**/p/[id]/status** — legacy compatible route; owner authorization; private status and analytics, empty/error and pending state. Do not reveal sensitive response details publicly. Distinguish opened and answered, never interpret nonresponse as rejection.
**/stories (new)** — private dashboard list/drafts/published, title, template, updated time, status, resume/edit/copy/delete when permitted. Confirm destructive delete; existing anonymous links require approved ownership recovery design.
**Checkout / thank-you** — preserve provider checkout, clear Rs 29 working price, loading, success, failure, cancel, retry, pending reconciliation. Copy/share only after confirmed entitlement. Native share with clipboard fallback. No duplicate payments on refresh.
**Contact / privacy / terms / refund-policy** — consistent readable typography and accessible navigation, accurate contact info and existing policy content; proposed policy changes reviewed by owner before publish. /proposal/[id] legacy redirect retained.

## Signature visual mechanics
Love: warm champagne highlights against burgundy/midnight, tactile envelope flap and wax seal, serif chapter cards. Birthday: midnight blue with coral/gold bursts, original ribbon gift, cheerful bright finale. Memory Film: near-black with film-frame borders and warm photo grading, captions legible against overlay. Date: burgundy/cream ticket, tactile perforation, elegant scene. Thank You: plum and cream note, quiet reveal. Use a common brand frame but do not make every template visually identical.

## Motion, performance and assets
UI feedback 120–220ms; transitions 250–450ms; special reveals 600–1200ms, skippable. Animate transform/opacity, pause offscreen loops, limit particle counts, no WebGL dependency initially. Reduced-motion version skips dramatic effects and avoids parallax. Keep reading pace recipient-controlled; no auto-advance of personal messages by default. Audio starts on explicit gesture, mute and pause visible; no licensed commercial tracks without permission. Optimize images to WebP/AVIF, responsive sizes, lazy-load below fold; original SVG/CSS objects preferred, no hotlinking. Save licensed/generated assets in existing public structure with provenance file (creator, source, license, generated status). No third-party personal photos in test fixtures.

## Visual acceptance
At 1440, 768, 390 and 320px: no clipping or horizontal scroll, clear hierarchy, usable forms, legible text. Capture before/after screenshots and inspect them (not simply assert screenshot exists). One coherent visual language, distinct chapter designs, real demo interaction, no placeholder art in shipped primary flows. Approval required on home/studio and one recipient scene before full visual implementation.

## Rendered direction
Bodoni Moda and DM Sans variable fonts via Fontsource (OFL). Original envelope and gift artwork generated for StoryShare, compressed to local WebP. Custom star-envelope SVG. CSS tokens in globals.css use warmer champagne #e5c394 for text. The angled frame competed with the seal and overlapped controls on narrow screens. The split composition won. See docs/evidence/spike. Keep photography still and animate chapter transitions around it.

## Final components and provenance

Next.js serves responsive WebP artwork on the homepage and in the gallery, editor picker and dashboard. Local image optimization is restricted to the public art directory. Personal photographs stay in the existing authenticated draft or recipient payload and bypass the public image cache.

The hero, gallery and opening chapters reuse originals in apps/web/public/art. The envelope is a single generated still. The four additional objects were generated as a contact sheet for this project, separated into individual squares and encoded in WebP. Demo film frames use the same artwork. No third-party reference art or customer photos were included. The birthday folder remains reference-only. Original CSS creates the tap candle, star burst, theater ticket, paper reveal and print mounts. Sound.tsx synthesizes two short melodies with Web Audio only after a click. Existing MP3 assets remain unused pending rights confirmation.

The design uses warm ivory on midnight, gold for actions and italic emphasis, thin borders and large display titles. The desktop gallery leads with two wide pieces followed by three smaller stories. On mobile, the studio preview is a native dialog with an explicit close action and Escape support. The first recipient scene is visible before the entrance transition can start. Motion preferences suppress timed decorative transitions. The keyboard and touch use the same buttons for acceptance and decline.
