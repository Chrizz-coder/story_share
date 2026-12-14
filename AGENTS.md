# StoryShare development policy

StoryShare is a personal creative prototype. It has no customers, commercial commitments or customer migration obligations. Prioritize interesting, usable experiences and small working changes. Within the requested task, make design and technical decisions independently. Redesign or remove obsolete features, experiment with interactions, refactor, simplify and evolve schemas as useful. Historical prototype behavior is optional. Avoid enterprise processes and speculative migrations.

## Working agreement

- Inspect Git status, branches, remote and HEAD, fetch origin and switch to the tracking branch `redesign/storyshare-v2` before editing. Verify the active branch. Stop and report authentication or switch failures. Preserve all uncommitted work and the existing installation and startup commands.
- Read this file, the latest progress and relevant project docs first. Start with [deployment](docs/DEPLOYMENT.md), [product](docs/PRODUCT.md), [design](docs/DESIGN.md), [architecture](docs/ARCHITECTURE.md), [plan](docs/PLAN.md), [checks](docs/TEST_PLAN.md) and [references](reference/STORYSHARE_REFERENCES.md). Older milestone and migration notes describe historical goals. This prototype policy supersedes them.
- Stay within the requested scope. Commit related changes together and update the existing PR when requested. Never force-push, push directly to main, merge a PR or deploy to production without explicit approval. Render auto-deploys from main.
- Preserve private data. Explain the impact and obtain explicit approval before deleting existing database contents, exposing private data, running destructive database operations, changing accounts or spending money. Never print or commit real secrets. Test only with synthetic data in an isolated database, mocked payments or Razorpay test credentials. Never charge real money during verification.
- Keep Vercel, Render, MongoDB, NextAuth with Google, Razorpay and GitHub. Keep the existing environment names and meanings. Document any necessary new variable in docs/DEPLOYMENT.md with name, purpose, required status, service, source or generation instructions and impact on existing values. Keep STORY_PROXY_SECRET private and distinct from NEXTAUTH_SECRET. Never enable STORY_SANDBOX on hosted services.
- Preserve server pricing, signed identity checks, private drafts, verified capture and idempotent publication. Never weaken authorization or tests for convenience. Use original or licensed art and synthetic screenshots. Keep controls accessible, audio opt-in and recipient choices voluntary.

## Verification

Use the repo's pinned pnpm. Prefer the smallest meaningful checks for the change. For release work run lint, both type checks and production builds, API tests and the existing Chromium smoke and journey tests. Cover mobile, home and gallery, creation and preview, sign-in configuration, MongoDB, payment verification, publishing and sharing. Inspect the actual UI for visual changes. Keep build output separate from a running Next dev server.

Record results, limitations and next actions in docs/PROGRESS_LOG.md. Update CHANGELOG.md for user-facing changes. Distinguish mock, local and hosted results. Do not claim a provider worked without testing it.
