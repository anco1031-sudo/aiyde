import { useQuery } from "@tanstack/react-query"
import { HumanMessage } from "@langchain/core/messages"
import { Button, Input, Select } from "antd"
import { useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import {
  applyChunk,
  setColumnStatus,
  type CompareColumn as CompareColumnType
} from "@/features/compare/compare-types"
import { runCompare } from "@/features/compare/run-compare"
import { pageAssistModel } from "@/models"
import { fetchChatModels, getOllamaURL } from "@/services/ollama"
import { CompareColumn } from "./CompareColumn"

const MAX_MODELS = 3

export const Compare = () => {
  const { t } = useTranslation("option")
  const [selectedModels, setSelectedModels] = useState<string[]>([])
  const [prompt, setPrompt] = useState("")
  const [columns, setColumns] = useState<CompareColumnType[]>([])
  const [running, setRunning] = useState(false)
  const abortRef = useRef<AbortController | null>(null)

  const { data: models } = useQuery({
    queryKey: ["getAllModelsForSelect"],
    queryFn: async () => await fetchChatModels({ returnEmpty: true })
  })

  const run = async () => {
    if (!prompt.trim() || selectedModels.length < 2 || running) return
    const controller = new AbortController()
    abortRef.current = controller
    setRunning(true)
    setColumns(selectedModels.map((model) => ({ model, text: "", status: "streaming" })))
    try {
      await runCompare({
        prompt,
        models: selectedModels,
        signal: controller.signal,
        getModel: async (model) =>
          await pageAssistModel({ model, baseUrl: await getOllamaURL() }),
        buildMessages: (prompt) => [new HumanMessage(prompt)],
        onChunk: (model, chunk) =>
          setColumns((prev) => applyChunk(prev, model, chunk)),
        onDone: (model) => setColumns((prev) => setColumnStatus(prev, model, "done")),
        onError: (model, error) =>
          setColumns((prev) =>
            controller.signal.aborted
              ? setColumnStatus(prev, model, "idle", "stopped")
              : setColumnStatus(
                  prev,
                  model,
                  "error",
                  error instanceof Error ? error.message : String(error)
                )
          )
      })
    } finally {
      setRunning(false)
      abortRef.current = null
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 p-4">
      <h1 className="text-2xl font-semibold">{t("compare.title")}</h1>
      <Select
        mode="multiple"
        size="large"
        placeholder={t("compare.pickModels")}
        value={selectedModels}
        onChange={(next) => {
          if (next.length <= MAX_MODELS) setSelectedModels(next)
        }}
        options={(models ?? []).map((model) => ({
          value: model.model,
          label: model.nickname || model.model
        }))}
      />
      <Input.TextArea
        autoSize={{ minRows: 3, maxRows: 8 }}
        placeholder={t("compare.promptPlaceholder")}
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
      />
      <div className="flex gap-2">
        <Button
          type="primary"
          size="large"
          disabled={running || selectedModels.length < 2 || !prompt.trim()}
          onClick={run}>
          {t("compare.run")}
        </Button>
        {running && (
          <Button size="large" danger onClick={() => abortRef.current?.abort()}>
            {t("compare.stop")}
          </Button>
        )}
      </div>
      {columns.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {columns.map((column) => (
            <CompareColumn key={column.model} column={column} />
          ))}
        </div>
      )}
    </div>
  )
}
