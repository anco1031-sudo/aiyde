import { createKnowledge } from "@/db/dexie/knowledge"
import { KNOWLEDGE_QUEUE } from "@/queue"
import { defaultEmbeddingModelForRag } from "@/services/ollama"
import { convertTextToSource } from "@/utils/to-source"
import PubSub from "pubsub-js"
import { buildClipTitle } from "./clip-meta"

export const clipTextToKnowledge = async ({
  text,
  title,
  url
}: {
  text: string
  title: string
  url: string
}): Promise<string> => {
  const embeddingModel = await defaultEmbeddingModelForRag()
  if (!embeddingModel) throw new Error("Add an embedding model in Settings → RAG first")

  const clipTitle = buildClipTitle(title, url)
  const source = await convertTextToSource({
    text,
    filename: `${clipTitle}.md`,
    mime: "text/markdown",
    asMarkdown: true,
    sourceType: "text_input"
  })
  const knowledge = await createKnowledge({
    title: clipTitle,
    source: [source],
    embedding_model: embeddingModel
  })
  PubSub.publish(KNOWLEDGE_QUEUE, knowledge.id)
  return knowledge.id
}
