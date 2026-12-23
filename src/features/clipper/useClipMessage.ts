import { notification } from "antd"
import { useEffect } from "react"
import { clipTextToKnowledge } from "./clip-to-knowledge"
import { clipTextToObsidian } from "./clip-to-obsidian"

type ClipPayload = {
  target: "both" | "knowledge" | "obsidian"
  url: string
  title: string
}

export const useClipMessage = () => {
  useEffect(() => {
    const listener = async (request: any) => {
      if (request?.from !== "background" || request?.type !== "clip") return
      const { text, payload } = request as { text: string; payload: ClipPayload }
      if (!payload) return
      if (payload.target !== "obsidian") {
        try {
          await clipTextToKnowledge({ text, title: payload.title, url: payload.url })
          notification.success({ message: "Saved to Knowledge", placement: "bottomRight" })
        } catch (error: any) {
          notification.error({
            message: "Knowledge clip failed",
            description: String(error?.message ?? error),
            placement: "bottomRight"
          })
        }
      }
      if (payload.target !== "knowledge") {
        try {
          const path = await clipTextToObsidian({ text, title: payload.title, url: payload.url })
          notification.success({ message: "Saved to Obsidian", description: path, placement: "bottomRight" })
        } catch (error: any) {
          notification.warning({
            message: "Obsidian clip failed",
            description: String(error?.message ?? error),
            placement: "bottomRight"
          })
        }
      }
    }
    browser.runtime.onMessage.addListener(listener)
    return () => browser.runtime.onMessage.removeListener(listener)
  }, [])
}
