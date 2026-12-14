#!/usr/bin/env bash
# Local development only. Run with the repository's pnpm and an isolated loopback MongoDB.
set -eu
export NODE_ENV=development STORY_SANDBOX=1 NEXT_TELEMETRY_DISABLED=1
export MONGO_URI=mongodb://127.0.0.1:27017/storyshare_v2_test
export API_URL=http://127.0.0.1:4000/graphql NEXTAUTH_URL=http://127.0.0.1:3000
export STORY_PROXY_SECRET="$(openssl rand -hex 32)"
export NEXTAUTH_SECRET="$(openssl rand -hex 32)"
pnpm run dev:api &
api=$!
pnpm run dev:web &
web=$!
trap 'kill "$api" "$web" 2>/dev/null || true' EXIT
wait -n
