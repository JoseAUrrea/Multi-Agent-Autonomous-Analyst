import type { GraphStateType } from "../state.js";
import { getIndex, getEmbeddings } from "../clients/pinecone.js";

export async function retrieverNode(
  state: GraphStateType
): Promise<Partial<GraphStateType>> {
  const { query } = state;

  const embeddings = getEmbeddings();
  const queryEmbedding = await embeddings.embedQuery(query);

  const index = getIndex();
  const results = await index.query({
    vector: queryEmbedding,
    topK: 5,
    includeMetadata: true,
  });

  const retrievedDocs = (results.matches ?? []).map((match) => ({
    id: match.id,
    content: (match.metadata?.text as string) ?? "",
    score: match.score ?? 0,
    metadata: (match.metadata as Record<string, unknown>) ?? {},
  }));

  return { retrievedDocs };
}
