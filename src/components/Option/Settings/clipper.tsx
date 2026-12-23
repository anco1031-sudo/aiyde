import { Button, Input, message } from "antd"
import { useStorage } from "@plasmohq/storage/hook"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import {
  CLIPPER_STORAGE_KEYS,
  DEFAULT_OBSIDIAN_CONFIG
} from "@/features/clipper/clipper-settings"
import { vaultPath, writeVaultNote } from "@/services/obsidian"

export const ClipperSettings = () => {
  const { t } = useTranslation("settings")
  const [url, setUrl] = useStorage(CLIPPER_STORAGE_KEYS.url, DEFAULT_OBSIDIAN_CONFIG.url)
  const [apiKey, setApiKey] = useStorage(CLIPPER_STORAGE_KEYS.apiKey, "")
  const [folder, setFolder] = useStorage(CLIPPER_STORAGE_KEYS.folder, DEFAULT_OBSIDIAN_CONFIG.folder)
  const [testing, setTesting] = useState(false)

  const testConnection = async () => {
    setTesting(true)
    try {
      const path = vaultPath(folder ?? DEFAULT_OBSIDIAN_CONFIG.folder, "_aiy-test.md")
      await writeVaultNote(
        {
          url: url ?? DEFAULT_OBSIDIAN_CONFIG.url,
          apiKey: apiKey ?? "",
          folder: folder ?? DEFAULT_OBSIDIAN_CONFIG.folder
        },
        path,
        "Aiy was here."
      )
      message.success(t("clipper.testSuccess"))
    } catch (error: any) {
      message.error(`${t("clipper.testError")}: ${error?.message ?? error}`)
    } finally {
      setTesting(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-semibold mb-1">{t("clipper.title")}</h1>
      <p className="text-sm text-gray-500 mb-6">{t("clipper.help")}</p>

      <label className="block text-sm font-medium mb-1">{t("clipper.url")}</label>
      <Input
        size="large"
        value={url ?? DEFAULT_OBSIDIAN_CONFIG.url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder={DEFAULT_OBSIDIAN_CONFIG.url}
        className="mb-4"
      />

      <label className="block text-sm font-medium mb-1">{t("clipper.apiKey")}</label>
      <Input.Password
        size="large"
        value={apiKey ?? ""}
        onChange={(e) => setApiKey(e.target.value)}
        placeholder={t("clipper.apiKeyPlaceholder")}
        className="mb-4"
      />

      <label className="block text-sm font-medium mb-1">{t("clipper.folder")}</label>
      <Input
        size="large"
        value={folder ?? DEFAULT_OBSIDIAN_CONFIG.folder}
        onChange={(e) => setFolder(e.target.value)}
        placeholder={DEFAULT_OBSIDIAN_CONFIG.folder}
        className="mb-6"
      />

      <Button size="large" loading={testing} onClick={testConnection}>
        {t("clipper.testConnection")}
      </Button>
    </div>
  )
}
