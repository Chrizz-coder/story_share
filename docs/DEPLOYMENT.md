# StoryShare deployment

Use the existing Vercel project and Render web service. No new database, account, payment product or migration is needed. **Review before merging.** The existing Render service auto-deploys from `main`. Saving environment changes can also start a deploy. Stage changes without deploying until the owner approves release.

## What changed from main

Compared with `origin/main` at `9fc9816`, the workspace roots, Vercel commands, API start command, MongoDB URI, Google provider, NextAuth JWT sessions, OAuth callback and Razorpay variable names remain compatible. No variable was renamed. Node 24.x is the common deployment target for Next.js 15 and Apollo Server 6. The latter needs at least Node 22.18. Use pnpm 10.33.0 from the root packageManager field.

The only new hosted application variable is **STORY_PROXY_SECRET**. A read-only check of Render service `story_share_api` found this name and all ten original backend names already present. The dashboard exposes key names to this check, not values. Vercel values and the Google console were not inspected. The repository blueprint now declares the shared secret. Do not create a second service from the blueprint.

## Shared secret

1. Look for `STORY_PROXY_SECRET` in **Render → story_share_api → Environment** and **Vercel → StoryShare project → Settings → Environment Variables**. If both already contain the same strong private value, keep it. If only one has it, securely copy that value into the matching scope on the other platform.
2. If missing, too short or impossible to match, run `openssl rand -hex 32` once in a private terminal. Store the resulting 64 hex characters in a password manager. Paste the **same** string on both servers, without quotes, spaces or a trailing newline. Do not generate two values. Keep `NEXTAUTH_SECRET` separate and unchanged. Never use a public prefix, commit the value or paste it in a PR.
3. Scope the production pair to production only. Use a different matching pair for an isolated preview backend and its Vercel Preview scope. Do not share production credentials with untrusted preview code. Apply both sides together at the approved release. Changing this value on only one service breaks signed requests until both are running with the same value.

The browser posts to `/api/graphql`. Next.js reads the NextAuth JWT and signs its subject, timestamp and request body. Render verifies that proof within 30 seconds. A missing or mismatched secret can leave home and public stories working while private operations fail. A successful `hello` query alone does not verify sign-in.

## Vercel frontend

1. Keep the existing GitHub repository, Next.js preset and Root Directory `apps/web`. Include files outside the root directory so the workspace lockfile is available. Select **Node.js 24.x**. Keep the existing `apps/web/vercel.json` settings. Install is `cd ../.. && pnpm install`, build is `cd ../.. && pnpm install && pnpm --filter web build`, output is `.next`. Vercel serves the app. No custom start command is needed.
2. In **Settings → Environment Variables**, verify the production entries below. The example web origin is the one in the repository's privacy page. If the project's canonical domain differs, use that exact HTTPS origin consistently for NextAuth, Google and Render. Use the actual stable preview origin for preview OAuth.

| Variable | Requirement and value |
| --- | --- |
| GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET | Required for sign-in. Keep the existing Google Cloud OAuth web client pair. |
| NEXTAUTH_SECRET | Required. Keep the existing strong session secret. Generate a separate random value only for a new installation. |
| NEXTAUTH_URL | Required for a stable callback. Use `https://story-share-web.vercel.app` if still canonical, with no path. |
| API_URL | Preferred server endpoint. Set `https://story-share.onrender.com/graphql` for the existing Render service. Include `/graphql` exactly once. |
| NEXT_PUBLIC_API_URL | Optional fallback if API_URL is empty. Can be removed when API_URL is set. Only a public endpoint belongs here. Rebuild after changing it. |
| STORY_PROXY_SECRET | Required for owner requests. Use the shared secret above. |

3. In **Google Cloud → Google Auth Platform → Clients**, open the existing Web application client. Keep the authorized JavaScript origin `https://story-share-web.vercel.app` and authorized redirect URI `https://story-share-web.vercel.app/api/auth/callback/google` if that is the domain used. Replace only the origin when using another domain. No wildcard or trailing slash. No Render callback. Check `/api/auth/providers` for the exact Google callback URL.
4. Apply the settings to a new build only when authorized. Never point a v2 frontend at the old main API for publishing. An isolated preview must use its own matching v2 API and test data.

## Render GraphQL API

1. Use the existing **story_share_api** native Node service. Keep Root Directory `apps/api` and Start Command `node dist/index.js`. Under **Settings → Build & Deploy**, verify that **Build Command** matches `render.yaml`. If the service is managed manually, set it to

   ```sh
   corepack pnpm install --frozen-lockfile && corepack pnpm build
   ```

   Calling pnpm through Corepack uses the workspace's pinned version without trying to replace `/usr/bin/pnpm` on Render's read-only filesystem. The root and API `.node-version` files select Node 24. If a dashboard NODE_VERSION override exists, remove it or align it with 24.x. No new override is needed.
2. Verify **Environment**. The process listens on `0.0.0.0` and the supplied port after MongoDB connects. Use `/health` to check startup. The existing default TCP health check can stay.

| Variable | Requirement and value |
| --- | --- |
| MONGO_URI | Required on Render. Keep the existing MongoDB connection string, database, credentials, options and network access. Do not use the local fallback. |
| FRONTEND_URL | Set to the canonical Vercel origin, e.g. `https://story-share-web.vercel.app`. Production CORS allows this exact origin and server requests with no Origin. No blanket preview domains. |
| NODE_ENV | Keep `production` on Render, including hosted test builds. |
| PORT | Keep Render's assigned value or the existing explicit port. The blueprint uses 4000. |
| RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET | Required for checkout. Use a matching pair from Razorpay Dashboard → Account & Settings → API Keys in the chosen mode. Use **test** keys during verification. Keep the secret on Render only. |
| STORY_PROXY_SECRET | Required for owner requests. Use the same private value as Vercel. |
| SMTP_EMAIL, SMTP_PASSWORD, SMTP_HOST, SMTP_PORT | Optional. The retained mail helper reads them but v2 checkout never calls it. Leave in place for the old app or remove after switching if unused elsewhere. |

3. Razorpay accepts both test and live key IDs. No mode flag is required. A live pair allows real charges. Keep live credentials out of verification. The server prices one story at ₹29 (2900 paise, INR), binds the order to the owner, story and key, verifies the callback HMAC and checks the provider's captured, unrefunded payment. Retry checks the saved order before reopening checkout. Use a fresh draft when switching test/live keys because each checkout retains its original key. No new webhook secret is required.

## Verification and recovery

- Examples are [web](../apps/web/.env.example) and [API](../apps/api/.env.example). For separate local services copy to `apps/web/.env.local` and `apps/api/.env` only if those files do not exist. Never copy development values into hosting. For the local simulation use [the helper](../README.md#local-review) without real credentials.
- Leave `STORY_SANDBOX` unset on both hosts. It is only for the local helper. `CHROMIUM_PATH`, `EVIDENCE` and `NEXT_TELEMETRY_DISABLED` are optional test/tool settings. CI supplies RUNNER_TEMP. None are required for deployment.
- After approval, release a compatible API and frontend together. Check Render `/health`, then run the following against the matching web origin.

```sh
curl -fsS https://story-share.onrender.com/health
curl -fsS https://story-share-web.vercel.app/api/auth/providers
curl -fsS https://story-share-web.vercel.app/api/graphql \
  -H 'Content-Type: application/json' --data '{"query":"{ hello }"}'
```

- Expect healthy API, Google provider with the correct redirect, and `Hello, world!`. On an isolated test pair, sign in with Google, save and reopen a private draft, preview it on mobile, publish via Razorpay **test mode**, retry once and open the same link signed out. Verify the draft was inaccessible before payment. No real charge is needed.
- If checks fail, pause checkout and restore the last compatible frontend and API pair with matching secrets. Do not expose private v2 records through the old unrestricted reader. No data deletion or rollback migration is required.
