import assert from "node:assert/strict"
import { test } from "node:test"
import { applyChunk, setColumnStatus } from "../src/features/compare/compare-types.ts"
import { runCompare } from "../src/features/compare/run-compare.ts"

const columns = [
  { model: "a", text: "", status: "streaming" as const },
  { model: "b", text: "", status: "streaming" as const }
]

test("applyChunk appends only to the matching column", () => {
  const next = applyChunk(applyChunk(columns, "a", "1"), "a", "2")
  assert.equal(next[0].text, "12")
  assert.equal(next[1].text, "")
})

test("setColumnStatus marks the matching column with an error", () => {
  const next = setColumnStatus(columns, "b", "error", "boom")
  assert.equal(next[1].status, "error")
  assert.equal(next[1].error, "boom")
  assert.equal(next[0].status, "streaming")
})

test("runCompare streams each model into its own column", async () => {
  const seen: Record<string, string> = {}
  const fakeModel = (chunks: string[]) => ({
    stream: async function* () {
      for (const chunk of chunks) yield { content: chunk }
    }
  })
  await runCompare({
    prompt: "hi",
    models: ["a", "b"],
    getModel: async (model) => fakeModel(model === "a" ? ["1", "2"] : ["x"]),
    buildMessages: (prompt) => [{ role: "user", content: prompt }],
    onChunk: (model, chunk) => {
      seen[model] = (seen[model] ?? "") + chunk
    },
    onDone: () => {},
    onError: () => {}
  })
  assert.deepEqual(seen, { a: "12", b: "x" })
})

test("runCompare passes the abort signal to the model stream", async () => {
  const controller = new AbortController()
  let seenSignal: AbortSignal | undefined
  await runCompare({
    prompt: "hi",
    models: ["a"],
    signal: controller.signal,
    getModel: async () => ({
      stream: async function* (_messages: any[], config?: any) {
        seenSignal = config?.signal
        yield { content: "x" }
      }
    }),
    buildMessages: () => [],
    onChunk: () => {},
    onDone: () => {},
    onError: () => {}
  })
  assert.equal(seenSignal, controller.signal)
})

test("runCompare reports a failing model without cancelling the others", async () => {
  const done: string[] = []
  const errors: string[] = []
  await runCompare({
    prompt: "hi",
    models: ["bad", "good"],
    getModel: async (model) => {
      if (model === "bad") throw new Error("no provider")
      return {
        stream: async function* () {
          yield { content: "ok" }
        }
      }
    },
    buildMessages: () => [],
    onChunk: () => {},
    onDone: (model) => done.push(model),
    onError: (model) => errors.push(model)
  })
  assert.deepEqual(errors, ["bad"])
  assert.deepEqual(done, ["good"])
})
