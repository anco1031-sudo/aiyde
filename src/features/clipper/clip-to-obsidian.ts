import { writeVaultNoteWithRetry, buildClippingNote, clippingFilename, vaultPath } from "@/services/obsidian"
import { getObsidianConfig, isObsidianClipEnabled } from "./clipper-settings"
import { buildClipTitle } from "./clip-meta"

export const clipTextToObsidian = async ({
  text,
  title,
  url,
  clippedAt = new Date()
}: {
  text: string
  title: string
  url: string
  clippedAt?: Date
}): Promise<string> => {
  if (!(await isObsidianClipEnabled())) {
    throw new Error("Obsidian clipping is turned off in Settings → Clipper")
  }
  const config = await getObsidianConfig()
  if (!config.apiKey) throw new Error("Set the Obsidian API key in Settings → Clipper")

  const clipTitle = buildClipTitle(title, url)
  const filename = clippingFilename(clippedAt, clipTitle)
  const path = vaultPath(config.folder, filename)
  await writeVaultNoteWithRetry(config, path, buildClippingNote({ text, title: clipTitle, url, clippedAt }))
  return path
}
