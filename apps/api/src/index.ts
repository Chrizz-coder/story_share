import { rateLimit } from "express-rate-limit";
import dotenv from "dotenv";
dotenv.config();

import { createServer } from "http";
import express from "express";
import cors from "cors";
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@as-integrations/express4";
import { ApolloServerPluginDrainHttpServer } from "@apollo/server/plugin/drainHttpServer";
import { connectDB } from "./db.js";
import { schema } from "./schema/index.js";
import { createContext } from "./context.js";

const isDev = process.env.NODE_ENV !== "production";

async function main() {
  // ── 1. Connect to MongoDB ──────────────────────────────────────────────────
  await connectDB();

  // ── 2. Express app ─────────────────────────────────────────────────────────
  const app = express();
  const port = process.env.PORT || 4000;

  // ── 3. CORS ────────────────────────────────────────────────────────────────
  //
  // Strategy:
  //   • Requests with NO origin header (curl, Postman, server→server proxy)
  //     are always allowed. The Next.js /api/graphql proxy hits us this way.
  //   • Explicit browser origins are checked against an allowlist that also
  //     accepts any *.vercel.app preview URL so PR previews work automatically.
  //
  const explicitAllowed = [
    process.env.FRONTEND_URL, // e.g. https://your-app.vercel.app
    "http://localhost:3000",
    "http://localhost:3001",
  ].filter(Boolean) as string[];

  app.use(
    cors<cors.CorsRequest>({
      origin: (origin, callback) => {
        // No origin = server-to-server / curl / Postman — always allow
        if (!origin) return callback(null, true);

        // Exact match
        if (explicitAllowed.includes(origin)) return callback(null, true);

        // Any Vercel preview deployment (*.vercel.app)
        if (origin.endsWith(".vercel.app")) return callback(null, true);

        // Any Render preview deployment (*.onrender.com)
        if (origin.endsWith(".onrender.com")) return callback(null, true);

        if (isDev) {
          // In dev, log the rejected origin to help debugging
          console.warn(`[CORS] ⛔ Rejected origin: ${origin}`);
          console.warn(`[CORS] Allowed list: ${explicitAllowed.join(", ")}`);
        }
        callback(new Error(`CORS: Origin ${origin} not allowed`));
      },
      credentials: true,
    }),
  );

  app.use(
    "/graphql",
    rateLimit({
      windowMs: 60000,
      limit: 600,
      standardHeaders: true,
      legacyHeaders: false,
    }),
  );
  app.use(express.json({ limit: "4mb" }));
  app.use("/graphql", (_req, res, next) => {
    res.set("Cache-Control", "private, no-store");
    next();
  });

  // ── 5. Health check ────────────────────────────────────────────────────────
  app.get("/health", (_req, res) => {
    res.json({
      status: "ok",
      env: process.env.NODE_ENV,
      mongo: process.env.MONGO_URI ? "configured" : "NOT SET",
      frontendUrl: process.env.FRONTEND_URL || "NOT SET",
    });
  });

  // ── 6. Shared HTTP server ──────────────────────────────────────────────────
  const httpServer = createServer(app);

  // ── 7. Apollo Server ────────────────────────────────────────────────────
  const server = new ApolloServer({
    schema,
    plugins: [ApolloServerPluginDrainHttpServer({ httpServer })],
    includeStacktraceInErrorResponses: false,
    formatError(error) {
      if (error.extensions?.code === "INTERNAL_SERVER_ERROR")
        return { message: "Unable to complete request. Try again." };
      return error;
    },
  });

  await server.start();

  // ── 8. Mount GraphQL at /graphql ───────────────────────────────────────────
  app.use(
    "/graphql",
    expressMiddleware(server, {
      context: async ({ req }) => createContext({ req }),
    }),
  );

  // ── 9. Start ───────────────────────────────────────────────────────────────
  httpServer.listen(Number(port), "0.0.0.0", () => {
    console.log(`🚀 GraphQL ready  → http://localhost:${port}/graphql`);
    console.log(`❤️  Health check   → http://localhost:${port}/health`);
    console.log(`🌍 NODE_ENV       → ${process.env.NODE_ENV || "development"}`);
    console.log(
      `🗄  MONGO_URI     → ${process.env.MONGO_URI ? "✅ set" : "❌ NOT SET (using localhost fallback)"}`,
    );
    console.log(
      `🔗 FRONTEND_URL   → ${process.env.FRONTEND_URL || "❌ NOT SET"}`,
    );
  });
}

main().catch((err) => {
  console.error("❌ Failed to start server:", err);
  process.exit(1);
});
