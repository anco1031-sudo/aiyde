export type CompareColumn = {
  model: string
  text: string
  status: "idle" | "streaming" | "done" | "error"
  error?: string
}

export const applyChunk = (columns: CompareColumn[], model: string, chunk: string): CompareColumn[] =>
  columns.map((column) =>
    column.model === model ? { ...column, text: column.text + chunk } : column
  )

export const setColumnStatus = (
  columns: CompareColumn[],
  model: string,
  status: CompareColumn["status"],
  error?: string
): CompareColumn[] =>
  columns.map((column) => (column.model === model ? { ...column, status, error } : column))
