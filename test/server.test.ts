import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import { after, before, test } from "node:test";

process.env.ADMIN_TOKEN = "test-admin-token";
const { createApp } = await import("../src/server.js");
const server = createServer(createApp());

before(async () => {
  server.listen(0);
  await once(server, "listening");
});

after(async () => {
  server.close();
  await once(server, "close");
});

test("announcements require admin authorization and enforce cooldown", async () => {
  const address = server.address();
  assert.ok(address && typeof address !== "string");
  const endpoint = `http://127.0.0.1:${address.port}/api/announcements`;

  const unauthorized = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message: "Hello world" })
  });
  assert.equal(unauthorized.status, 401);

  const invalidMessage = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer test-admin-token"
    },
    body: JSON.stringify({ message: "   " })
  });
  assert.equal(invalidMessage.status, 400);

  const sent = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer test-admin-token"
    },
    body: JSON.stringify({ message: "Hello world" })
  });
  assert.equal(sent.status, 201);

  const tooSoon = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer test-admin-token"
    },
    body: JSON.stringify({ message: "Another message" })
  });
  assert.equal(tooSoon.status, 429);
  assert.ok(Number(tooSoon.headers.get("retry-after")) > 0);
});
