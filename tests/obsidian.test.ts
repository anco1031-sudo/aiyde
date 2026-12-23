import assert from "node:assert/strict"
import { test } from "node:test"
import {
  buildClippingNote,
  clippingFilename,
  sanitizeFilename,
  vaultPath,
  writeVaultNote,
  writeVaultNoteWithRetry
} from "../src/services/obsidian.ts"

test("sanitizeFilename replaces characters Obsidian forbids in note names", () => {
  assert.equal(sanitizeFilename('a/b\\c:d*e?f"g<h>i|j#k^l[m]n'), "a b c d e f g h i j k l m n")
})

test("sanitizeFilename falls back to clip when nothing is left", () => {
  assert.equal(sanitizeFilename("///"), "clip")
})

test("clippingFilename is dated, slugged and ends in .md", () => {
  assert.equal(
    clippingFilename(new Date("2026-12-23T14:30:00"), "Hello World"),
    "2026-12-23-1430-hello-world.md"
  )
})

test("buildClippingNote writes frontmatter and body", () => {
  const note = buildClippingNote({
    text: "Body text",
    title: "My Page",
    url: "https://example.com/x",
    clippedAt: new Date("2026-12-23T14:30:00")
  })
  assert.equal(
    note,
    '---\nsource: https://example.com/x\nurl: https://example.com/x\ntitle: "My Page"\nclipped: Wed 23, Dec 26 14:30\ntags: [clipping]\ntype: clipping\n---\n\nBody text\n'
  )
})

test("buildClippingNote escapes quotes and newlines in the title", () => {
  const note = buildClippingNote({
    text: "x",
    title: 'He said "hi"\nnow',
    url: "https://e.com",
    clippedAt: new Date("2026-12-23T14:30:00")
  })
  assert.match(note, /title: "He said \\"hi\\" now"/)
})

test("vaultPath joins and trims slashes", () => {
  assert.equal(vaultPath("/Workspace/Aiy/Inbox/", "/a.md"), "Workspace/Aiy/Inbox/a.md")
})

test("writeVaultNote PUTs to the REST API with the key", async () => {
  const calls: Array<{ url: string; init: any }> = []
  const fakeFetch = async (url: string, init: any) => {
    calls.push({ url, init })
    return { ok: true, status: 200 } as any
  }
  await writeVaultNote(
    { url: "http://127.0.0.1:27123/", apiKey: "k", folder: "f" },
    "Vault/Inbox/a b.md",
    "hi",
    fakeFetch as any
  )
  assert.equal(calls[0].url, "http://127.0.0.1:27123/vault/Vault/Inbox/a%20b.md")
  assert.equal(calls[0].init.method, "PUT")
  assert.equal(calls[0].init.headers.Authorization, "Bearer k")
  assert.equal(calls[0].init.headers["Content-Type"], "text/markdown")
  assert.equal(calls[0].init.body, "hi")
})

test("writeVaultNote throws with the status when the API rejects", async () => {
  const fakeFetch = async () => ({ ok: false, status: 401 } as any)
  await assert.rejects(
    () => writeVaultNote({ url: "http://x", apiKey: "", folder: "f" }, "f/a.md", "hi", fakeFetch as any),
    /401/
  )
})

test("writeVaultNoteWithRetry retries a transient failure", async () => {
  let calls = 0
  const flaky = async () => {
    calls++
    return calls < 2 ? ({ ok: false, status: 503 } as any) : ({ ok: true, status: 200 } as any)
  }
  await writeVaultNoteWithRetry(
    { url: "http://x", apiKey: "", folder: "f" },
    "f/a.md",
    "hi",
    { fetchImpl: flaky as any, sleep: async () => {} }
  )
  assert.equal(calls, 2)
})

test("writeVaultNoteWithRetry rethrows after the last attempt", async () => {
  let calls = 0
  const down = async () => {
    calls++
    return { ok: false, status: 500 } as any
  }
  await assert.rejects(
    () =>
      writeVaultNoteWithRetry({ url: "http://x", apiKey: "", folder: "f" }, "f/a.md", "hi", {
        fetchImpl: down as any,
        sleep: async () => {}
      }),
    /500/
  )
  assert.equal(calls, 2)
})
