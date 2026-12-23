import assert from "node:assert/strict"
import { test } from "node:test"
import { buildClipTitle } from "../src/features/clipper/clip-meta.ts"

test("buildClipTitle keeps the page title", () => {
  assert.equal(buildClipTitle("My Page", "https://example.com/a"), "My Page")
})

test("buildClipTitle falls back to the hostname", () => {
  assert.equal(buildClipTitle("   ", "https://example.com/a"), "example.com")
})
