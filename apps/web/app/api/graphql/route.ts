import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { createHmac } from "node:crypto";

export async function POST(req: NextRequest) {
  const fail = (status: number, message: string) =>
    NextResponse.json({ errors: [{ message }] }, { status });
  if (
    req.headers.get("content-type")?.split(";")[0] !== "application/json" ||
    req.headers.get("sec-fetch-site") === "cross-site"
  )
    return fail(403, "Invalid request.");
  if (Number(req.headers.get("content-length")) > 4194304)
    return fail(413, "Choose smaller photos.");
  const raw = await req.text();
  if (raw.length > 4194304) return fail(413, "Choose smaller photos.");
  try {
    const body = JSON.stringify(JSON.parse(raw));
    const key = process.env.STORY_PROXY_SECRET;
    const token = process.env.NEXTAUTH_SECRET ? await getToken({ req }) : null;
    const headers: Record<string, string> = {
      "content-type": "application/json",
    };
    if (token?.sub && key && key.length >= 32) {
      const identity = Buffer.from(token.sub).toString("base64url");
      const time = Date.now().toString();
      headers["x-story-user"] = identity;
      headers["x-story-time"] = time;
      headers["x-story-proof"] = createHmac("sha256", key)
        .update([identity, time, body].join("\n"))
        .digest("hex");
    }
    const url =
      process.env.API_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      "http://127.0.0.1:4000/graphql";
    const response = await fetch(url, {
      method: "POST",
      body,
      headers,
      cache: "no-store",
      signal: AbortSignal.timeout(20000),
      redirect: "error",
    });
    return new NextResponse(response.body, {
      status: response.status,
      headers: {
        "content-type": "application/json",
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return fail(502, "Connection lost. Please try again.");
  }
}
