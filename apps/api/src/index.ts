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

  // Render terminates TLS and appends the connecting IP at the last proxy hop.
  if (!isDev) app.set("trust proxy", 1);

  // Vercel forwards GraphQL server-to-server without an Origin header.
  const allowedOrigins = new Set(
    isDev
      ? [
          "http://localhost:3000",
          "http://localhost:3001",
          "http://127.0.0.1:3000",
        ]
      : [],
  );
  if (process.env.FRONTEND_URL)
    allowedOrigins.add(new URL(process.env.FRONTEND_URL).origin);
  app.use((req, res, next) => {
    const origin = req.get("origin");
    if (origin && !allowedOrigins.has(origin)) {
      res.sendStatus(403);
      return;
    }
    next();
  });
  app.use(cors({ origin: true, credentials: true }));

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
