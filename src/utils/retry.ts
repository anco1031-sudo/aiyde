export const retry = async <T>(
  fn: () => Promise<T>,
  {
    attempts = 10,
    delayMs = 500,
    sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))
  }: { attempts?: number; delayMs?: number; sleep?: (ms: number) => Promise<void> } = {}
): Promise<T> => {
  let lastError: unknown
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      return await fn()
    } catch (error) {
      lastError = error
      if (attempt < attempts) await sleep(delayMs)
    }
  }
  throw lastError
}
