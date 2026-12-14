import { Request } from "express";
import { createHmac, timingSafeEqual } from "node:crypto";
import { GraphQLError } from "graphql";

export interface Context {
  owner?: string;
}
export function owner(ctx: Context) {
  if (!ctx.owner)
    throw new GraphQLError("Sign in to manage your stories.", {
      extensions: { code: "UNAUTHENTICATED" },
    });
  return ctx.owner;
}

// Only the web server can attest to a NextAuth subject. Bind it to this exact request.
export async function createContext({
  req,
}: {
  req: Request;
}): Promise<Context> {
  const key = process.env.STORY_PROXY_SECRET;
  const identity = req.get("x-story-user");
  const time = req.get("x-story-time");
  const mac = req.get("x-story-proof");
  if (
    !key ||
    key.length < 32 ||
    !identity ||
    !time ||
    !mac ||
    !/^[a-f0-9]{64}$/.test(mac) ||
    !/^\d{13}$/.test(time) ||
    Math.abs(Date.now() - Number(time)) > 30000
  )
    return {};
  const expected = createHmac("sha256", key)
    .update([identity, time, JSON.stringify(req.body)].join("\n"))
    .digest();
  return timingSafeEqual(expected, Buffer.from(mac, "hex"))
    ? { owner: identity }
    : {};
}
