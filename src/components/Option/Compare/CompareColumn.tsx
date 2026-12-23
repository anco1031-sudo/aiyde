import Markdown from "@/components/Common/Markdown"
import type { CompareColumn as CompareColumnType } from "@/features/compare/compare-types"

const STATUS_STYLES: Record<CompareColumnType["status"], string> = {
  idle: "text-gray-400",
  streaming: "text-blue-500",
  done: "text-green-600",
  error: "text-red-500"
}

export const CompareColumn = ({ column }: { column: CompareColumnType }) => (
  <div className="flex flex-col overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
    <div className="flex items-center justify-between gap-2 border-b border-gray-200 bg-gray-50 px-3 py-2 dark:border-gray-700 dark:bg-gray-800">
      <span className="truncate text-sm font-medium" title={column.model}>
        {column.model}
      </span>
      <span className={`whitespace-nowrap text-xs ${STATUS_STYLES[column.status]}`}>
        {column.status}
      </span>
    </div>
    <div className="max-h-[60vh] flex-1 overflow-y-auto p-3">
      {column.text ? (
        <Markdown message={column.text} />
      ) : (
        <p className="text-sm text-gray-400">…</p>
      )}
      {column.error && <p className="mt-2 text-xs text-red-500">{column.error}</p>}
    </div>
  </div>
)
