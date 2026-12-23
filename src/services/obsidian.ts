import dayjs from "dayjs"

export type ObsidianConfig = { url: string; apiKey: string; folder: string }

const OBSIDIAN_FORBIDDEN = /[\\/:*?"<>|#^[\]]/g

export const sanitizeFilename = (title: string): string => {
  const cleaned = title.replace(OBSIDIAN_FORBIDDEN, " ").replace(/\s+/g, " ").trim()
  return cleaned.length > 0 ? cleaned.slice(0, 60) : "clip"
}

export const clippingFilename = (clippedAt: Date, title: string): string =>
  `${dayjs(clippedAt).format("YYYY-MM-DD-HHmm")}-${sanitizeFilename(title)
    .toLowerCase()
    .replace(/ /g, "-")}.md`

const yamlString = (value: string): string =>
  `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, " ")}"`

export const buildClippingNote = ({
  text,
  title,
  url,
  clippedAt,
  tags = ["clipping"]
}: {
  text: string
  title: string
  url: string
  clippedAt: Date
  tags?: string[]
}): string =>
  [
    "---",
    `source: ${url}`,
    `url: ${url}`,
    `title: ${yamlString(title)}`,
    `clipped: ${dayjs(clippedAt).format("ddd D, MMM YY HH:mm")}`,
    `tags: [${tags.join(", ")}]`,
    "type: clipping",
    "---",
    "",
    text,
    ""
  ].join("\n")

export const vaultPath = (folder: string, filename: string): string =>
  [folder, filename]
    .map((part) => part.replace(/^\/+|\/+$/g, ""))
    .filter((part) => part.length > 0)
    .join("/")

export const writeVaultNote = async (
  config: ObsidianConfig,
  path: string,
  content: string,
  fetchImpl: typeof fetch = fetch
): Promise<void> => {
  const base = config.url.replace(/\/+$/, "")
  const encoded = path.split("/").map(encodeURIComponent).join("/")
  const response = await fetchImpl(`${base}/vault/${encoded}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      "Content-Type": "text/markdown"
    },
    body: content
  })
  if (!response.ok) {
    throw new Error(`Obsidian REST API answered ${response.status}`)
  }
}

export const writeVaultNoteWithRetry = async (
  config: ObsidianConfig,
  path: string,
  content: string,
  {
    attempts = 2,
    delayMs = 300,
    fetchImpl = fetch,
    sleep
  }: {
    attempts?: number
    delayMs?: number
    fetchImpl?: typeof fetch
    sleep?: (ms: number) => Promise<void>
  } = {}
): Promise<void> => {
  let lastError: unknown
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      return await writeVaultNote(config, path, content, fetchImpl)
    } catch (error) {
      lastError = error
      if (attempt < attempts) await (sleep ?? ((ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))))(delayMs)
    }
  }
  throw lastError
}
