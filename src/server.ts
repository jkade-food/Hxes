import { timingSafeEqual } from "node:crypto";
import { createServer } from "node:http";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import express, { type Request, type Response } from "express";

const cooldownMs = 30_000;
const maxMessageLength = 240;
const publicDirectory = resolve(dirname(fileURLToPath(import.meta.url)), "../public");

function hasValidAdminToken(request: Request, expectedToken: string): boolean {
  const authorization = request.header("authorization");
  if (!authorization?.startsWith("Bearer ")) return false;

  const provided = Buffer.from(authorization.slice("Bearer ".length));
  const expected = Buffer.from(expectedToken);
  return provided.length === expected.length && timingSafeEqual(provided, expected);
}

export function createApp() {
  const adminToken = process.env.ADMIN_TOKEN;
  if (!adminToken) throw new Error("Set ADMIN_TOKEN before starting the server.");

  const app = express();
  const clients = new Set<Response>();
  let lastAnnouncementAt = 0;

  app.use(express.json({ limit: "4kb" }));

  app.get("/api/events", (_request, response) => {
    response.set({
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "Content-Type": "text/event-stream"
    });
    response.flushHeaders();
    response.write(": connected\n\n");
    clients.add(response);

    const heartbeat = setInterval(() => response.write(": keep-alive\n\n"), 15_000);
    response.on("close", () => {
      clearInterval(heartbeat);
      clients.delete(response);
    });
  });

  app.post("/api/announcements", (request, response) => {
    if (!hasValidAdminToken(request, adminToken)) {
      return response.status(401).json({ error: "Admin authorization required." });
    }

    const message = typeof request.body?.message === "string" ? request.body.message.trim() : "";
    if (!message || message.length > maxMessageLength) {
      return response.status(400).json({ error: `Enter a message of 1-${maxMessageLength} characters.` });
    }

    const now = Date.now();
    const remainingMs = cooldownMs - (now - lastAnnouncementAt);
    if (remainingMs > 0) {
      const retryAfter = Math.ceil(remainingMs / 1000);
      response.set("Retry-After", String(retryAfter));
      return response.status(429).json({ error: `Please wait ${retryAfter} seconds before the next announcement.` });
    }

    lastAnnouncementAt = now;
    const announcement = { message, sentAt: new Date(now).toISOString() };
    const event = `event: announcement\ndata: ${JSON.stringify(announcement)}\n\n`;
    for (const client of clients) client.write(event);

    return response.status(201).json({ announcement });
  });

  app.use(express.static(publicDirectory));
  return app;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT ?? 3000);
  createServer(createApp()).listen(port, () => {
    console.log(`GSLabX announcements demo listening on port ${port}`);
  });
}
