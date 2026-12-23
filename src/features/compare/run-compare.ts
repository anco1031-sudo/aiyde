export const runCompare = async ({
  prompt,
  models,
  getModel,
  buildMessages,
  onChunk,
  onDone,
  onError
}: {
  prompt: string
  models: string[]
  getModel: (model: string) => Promise<{ stream: (messages: any[]) => AsyncIterable<any> }>
  buildMessages: (prompt: string) => any[]
  onChunk: (model: string, chunk: string) => void
  onDone: (model: string) => void
  onError: (model: string, error: unknown) => void
}): Promise<void> => {
  const messages = buildMessages(prompt)
  await Promise.all(
    models.map(async (model) => {
      try {
        const chatModel = await getModel(model)
        for await (const chunk of await chatModel.stream(messages)) {
          const content = typeof chunk?.content === "string" ? chunk.content : ""
          if (content.length > 0) onChunk(model, content)
        }
        onDone(model)
      } catch (error) {
        onError(model, error)
      }
    })
  )
}
