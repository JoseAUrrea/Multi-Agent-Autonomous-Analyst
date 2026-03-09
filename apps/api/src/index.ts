import express, { type Request, type Response, type NextFunction } from "express";
import cors from "cors";
import crypto from "crypto";
import { fileURLToPath } from "url";
import path from "path";
import dotenv from "dotenv";
import { runGraphStreaming } from "agents";
import type { QueryRequest, Thread, Message, QueryResponse } from "types";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../../../.env") });

const app = express();
app.use(cors());
app.use(express.json());

const DEMO_PASSWORD = process.env.DEMO_PASSWORD ?? "";
const TOKEN_SECRET = process.env.TOKEN_SECRET ?? crypto.randomUUID();
const activeTokens = new Set<string>();

function generateToken(): string {
  const token = crypto.createHash("sha256")
    .update(TOKEN_SECRET + Date.now().toString())
    .digest("hex");
  activeTokens.add(token);
  return token;
}

function requireAuth(req: Request, res: Response, next: NextFunction): void {
  if (!DEMO_PASSWORD) {
    next();
    return;
  }

  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token || !activeTokens.has(token)) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  next();
}

// --- Public routes ---

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.post("/login", (req, res) => {
  if (!DEMO_PASSWORD) {
    res.json({ token: "no-auth", message: "Auth disabled" });
    return;
  }

  const { password } = req.body;
  if (password !== DEMO_PASSWORD) {
    res.status(401).json({ error: "Invalid password" });
    return;
  }

  const token = generateToken();
  res.json({ token });
});

// --- Protected routes ---

const threads: Map<string, Thread> = new Map();
const messages: Map<string, Message[]> = new Map();

app.get("/threads", requireAuth, (_req, res) => {
  const allThreads = Array.from(threads.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  res.json(allThreads);
});

app.get("/threads/:threadId/messages", requireAuth, (req, res) => {
  const threadMessages = messages.get(req.params.threadId as string) ?? [];
  res.json(threadMessages);
});

app.post("/query", requireAuth, async (req, res) => {
  const { userId, query, threadId } = req.body as QueryRequest;

  const activeThreadId = threadId ?? crypto.randomUUID();

  if (!threads.has(activeThreadId)) {
    threads.set(activeThreadId, {
      id: activeThreadId,
      title: query.slice(0, 60),
      createdAt: new Date().toISOString(),
      lastQuery: query,
    });
    messages.set(activeThreadId, []);
  } else {
    const thread = threads.get(activeThreadId)!;
    thread.lastQuery = query;
  }

  const threadMessages = messages.get(activeThreadId)!;
  threadMessages.push({
    id: crypto.randomUUID(),
    role: "user",
    content: query,
    timestamp: new Date().toISOString(),
  });

  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    Connection: "keep-alive",
  });

  try {
    const generator = runGraphStreaming(query);
    let finalResult: QueryResponse | null = null;

    for await (const event of generator) {
      if (event.type === "step") {
        res.write(`data: ${JSON.stringify({ type: "step", data: event.data })}\n\n`);
      } else if (event.type === "done") {
        const result = event.data as {
          report: string;
          sources: { id: string; content: string; score: number; metadata: Record<string, unknown> }[];
          trace: typeof event.data extends { trace: infer T } ? T : never;
        };

        finalResult = {
          threadId: activeThreadId,
          report: result.report,
          sources: result.sources.map((s) => ({
            id: s.id,
            title: (s.metadata?.title as string) ?? `Source ${s.id}`,
            content: s.content,
            score: s.score,
          })),
          trace: result.trace,
        };

        threadMessages.push({
          id: crypto.randomUUID(),
          role: "assistant",
          content: result.report,
          timestamp: new Date().toISOString(),
          trace: result.trace,
          sources: finalResult.sources,
        });

        res.write(`data: ${JSON.stringify({ type: "done", data: finalResult })}\n\n`);
      }
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    res.write(`data: ${JSON.stringify({ type: "error", data: { message } })}\n\n`);
  }

  res.end();
});

const PORT = parseInt(process.env.PORT ?? "4000", 10);
app.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT}`);
});
