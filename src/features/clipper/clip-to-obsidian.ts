import { buildClippingNote, clippingFilename, vaultPath, writeVaultNote } from "@/services/obsidian"
import { getObsidianConfig } from "./clipper-settings"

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
  const config = await getObsidianConfig()
  if (!config.apiKey) throw new Error("Set the Obsidian API key in Settings → Clipper")

  const filename = clippingFilename(clippedAt, title)
  const path = vaultPath(config.folder, filename)
  await writeVaultNote(config, path, buildClippingNote({ text, title, url, clippedAt }))
  return path
}
