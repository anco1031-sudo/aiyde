import { Storage } from "@plasmohq/storage"
import type { ObsidianConfig } from "@/services/obsidian"

// same default area as the useStorage hook that the settings page writes with
const storage = new Storage()

export const CLIPPER_STORAGE_KEYS = {
  url: "obsidianUrl",
  apiKey: "obsidianApiKey",
  folder: "obsidianFolder",
  enabled: "obsidianClipEnabled"
} as const

export const DEFAULT_OBSIDIAN_CONFIG: ObsidianConfig = {
  url: "http://127.0.0.1:27123",
  apiKey: "",
  folder: "Workspace/Aiy/Inbox"
}

export const getObsidianConfig = async (): Promise<ObsidianConfig> => ({
  url: (await storage.get<string>(CLIPPER_STORAGE_KEYS.url)) || DEFAULT_OBSIDIAN_CONFIG.url,
  apiKey: (await storage.get<string>(CLIPPER_STORAGE_KEYS.apiKey)) || "",
  folder: (await storage.get<string>(CLIPPER_STORAGE_KEYS.folder)) || DEFAULT_OBSIDIAN_CONFIG.folder
})

export const isObsidianClipEnabled = async (): Promise<boolean> =>
  (await storage.get<boolean>(CLIPPER_STORAGE_KEYS.enabled)) ?? true
