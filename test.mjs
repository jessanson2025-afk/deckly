import { POST } from "./app/api/generate/route.js";
import { GET } from "./app/api/decks/route.js";
import assert from "node:assert/strict";
import test from "node:test";
delete process.env.OLLAMA_URL;
const generate = (notes) =>
  POST(
    Request.json
      ? Request.json({ notes })
      : new Request("http://localhost/", {
          method: "POST",
          body: JSON.stringify({ notes }),
        }),
  );
test("seed decks", async () => assert.equal((await GET().json()).length, 6));
test("validation", async () =>
  assert.equal((await generate("no")).status, 400));
test("event question", async () =>
  assert.equal(
    (
      await (
        await generate(
          "A page fault occurs when a requested page is unavailable.",
        )
      ).json()
    ).cards[0].q,
    "When does a page fault occur?",
  ));
test("Ollama adapter with simulated response", async () => {
  const old = global.fetch;
  process.env.OLLAMA_URL = "http://localhost:11434";
  global.fetch = async () =>
    Response.json({
      response: JSON.stringify({ cards: [{ q: "Test?", a: "Yes" }] }),
    });
  try {
    assert.equal(
      (await (await generate("Test content")).json()).engine,
      "Ollama",
    );
  } finally {
    global.fetch = old;
    delete process.env.OLLAMA_URL;
  }
});
