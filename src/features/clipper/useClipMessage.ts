import { useEffect } from "react"
import { toast } from "react-toastify"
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
      if (payload.target !== "obsidian") {
        try {
          await clipTextToKnowledge({ text, title: payload.title, url: payload.url })
          toast.success("Saved to Knowledge")
        } catch (error: any) {
          toast.error(`Knowledge: ${error?.message ?? error}`)
        }
      }
      if (payload.target !== "knowledge") {
        try {
          const path = await clipTextToObsidian({ text, title: payload.title, url: payload.url })
          toast.success(`Saved to Obsidian: ${path}`)
        } catch (error: any) {
          toast.warn(`Obsidian: ${error?.message ?? error}`)
        }
      }
    }
    browser.runtime.onMessage.addListener(listener)
    return () => browser.runtime.onMessage.removeListener(listener)
  }, [])
}
