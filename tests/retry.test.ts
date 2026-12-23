import assert from "node:assert/strict"
import { test } from "node:test"
import { retry } from "../src/utils/retry.ts"

test("retry returns as soon as fn succeeds", async () => {
  let calls = 0
  const value = await retry(async () => {
    calls++
    if (calls < 3) throw new Error("not yet")
    return "ok"
  }, { sleep: async () => {} })
  assert.equal(value, "ok")
  assert.equal(calls, 3)
})

test("retry rethrows the last error after the attempts run out", async () => {
  let calls = 0
  await assert.rejects(
    () => retry(async () => {
      calls++
      throw new Error(`fail ${calls}`)
    }, { attempts: 3, sleep: async () => {} }),
    /fail 3/
  )
  assert.equal(calls, 3)
})
