# StoryShare

StoryShare turns a message, photos and optional music into a greeting someone can open without an account. Choose a letter, birthday wish, photo album, invitation or thank-you note from the [gallery](docs/evidence/after/gallery-1440.jpg).

![StoryShare photo album with a caption and playback controls](docs/evidence/after/film-1440.jpg)

[Mobile birthday preview](docs/evidence/after/birthday-390.jpg) · [Architecture](docs/ARCHITECTURE.md) · [Test plan](docs/TEST_PLAN.md) · [Deployment](docs/DEPLOYMENT.md)

## How it works

- **Create.** The Next.js editor lets the sender preview a greeting before saving a draft. The [photo player](apps/web/components/Film.tsx) shows up to six captioned images. Changing photos manually pauses autoplay.
- **Publish.** The Express and Apollo API sets the ₹29 price on the server. In the Razorpay flow, the [payment resolver](apps/api/src/schema/resolvers/payment.ts) checks the signature and verifies capture before unlocking the link. This project is a prototype.
- **Share.** The [share controls](apps/web/components/Share.tsx) use the device’s share sheet or let the sender copy a link. The [recipient page](apps/web/app/p/%5Bid%5D/page.tsx) offers a retry if loading fails and ignores responses from a previous link.

Anyone with a published link can view the greeting and submit the first reply where replies are enabled. Share it only with the intended recipient.

## Try it locally

Use Node.js 24, pnpm 10.33.0, OpenSSL and a disposable MongoDB instance on `127.0.0.1:27017`. Start in a clean environment without provider credentials. From the repository root run

```sh
pnpm install --frozen-lockfile
bash tests/local.sh
```

The [local helper](tests/local.sh) starts the web app on port 3000 and the API on port 4000. It generates temporary secrets and uses the `storyshare_v2_test` database. Use synthetic names and photos. Keep `STORY_SANDBOX` confined to this local setup.

1. Open the [gallery](http://127.0.0.1:3000/experiences) or try the [photo album](http://127.0.0.1:3000/demo/memory).
2. Choose **Create a story**. At review, choose **Start local test session**, save the draft and simulate checkout. Starting checkout locks the draft.
3. Open the resulting link in another browser. Use [My stories](http://127.0.0.1:3000/stories) to revisit an interrupted checkout before signing out.

Each test sign-in creates a new identity. Signing out or restarting the helper ends access to that identity. Published test stories remain in the local database.

For separate services, configure the [environment variables](docs/DEPLOYMENT.md) before running `pnpm run dev:api` and `pnpm run dev:web`. Keep `STORY_PROXY_SECRET` private, identical on both servers and distinct from `NEXTAUTH_SECRET`. Use only test credentials during development.
