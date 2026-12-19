# StoryShare · Moments in Motion

[Live site](https://story-share.app/) · [Try the photo album](https://story-share.app/demo/memory)

Create an interactive gift from a message, music and photos. Recipients open a link without an account. This is a personal prototype. See [deployment and environment configuration](docs/DEPLOYMENT.md) for Vercel, Render and Razorpay. Use simulations or test credentials for development.

| Experience | Interaction |
| --- | --- |
| The Sealed Letter | Break a wax seal, read a letter and optionally answer a question |
| The Midnight Wish | Unwrap a gift and blow out a candle by tapping it |
| Our Little Universe | Step through one to six captioned photos or start autoplay |
| An Invitation | Open a ticket with venue-local time and reply yes or no |
| A Quiet Thank You | Unfold a note of appreciation |

## Local review

Use Node 24, pnpm 10.33.0, OpenSSL and a **local disposable** MongoDB on 127.0.0.1 port 27017. Start with a clean test environment without provider credentials. From the repository root run

```sh
pnpm install --frozen-lockfile
bash tests/local.sh
```

The helper starts the original dev scripts, generates ephemeral server secrets and connects only to storyshare_v2_test. Visit http://127.0.0.1:3000 and choose **Create a story**. At review, choose **Start local test session**, save, start checkout and simulate the outcome. A new test identity is created each time you sign in. Signing out or restarting the helper ends access to that temporary account. Local test publications persist in the test database. Only use synthetic names and photos.

- Explore `/experiences` and `/demo/romantic`, `/demo/birthday`, `/demo/memory`, `/demo/invitation` or `/demo/thanks`.
- The editor is at `/proposal/create`. `/create` redirects there. Save a complete draft at review. Starting checkout freezes it. Check payment again through `/stories` after an interruption.
- `/p/[id]` and the old `/proposal/[id]` redirect support existing recipient links. Share only with intended recipients. Whoever holds a new link can open it and submit the first answer where enabled.

## Separate development services

The original commands are `pnpm run dev:api` (Express, Apollo and MongoDB on port 4000) and `pnpm run dev:web` (Next.js on 3000). Configure only isolated test services. Do not set STORY_SANDBOX outside the disposable local helper.

| Scope | Variables |
| --- | --- |
| Both servers | Same private STORY_PROXY_SECRET, at least 32 random bytes. Keep it separate from the NextAuth secret. |
| Web server | NEXTAUTH_URL, NEXTAUTH_SECRET, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, API_URL pointing to the API's /graphql endpoint |
| API server | MONGO_URI for an isolated MongoDB database, FRONTEND_URL, optional PORT and test-only RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET |

Never expose secrets as NEXT_PUBLIC variables. Use HTTPS beyond loopback. The server derives the ₹29 INR price. There is no email delivery from this checkout. The local helper needs no external account.

## Project notes

[Testing commands](docs/TEST_PLAN.md) · [Progress](docs/PROGRESS_LOG.md) · [Architecture and rollback](docs/ARCHITECTURE.md) · [Screenshots](docs/evidence) · [Release review](docs/REVIEW.md)

Merge and production deployment require separate owner approval.
