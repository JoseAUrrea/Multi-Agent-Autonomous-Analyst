import { Pinecone } from "@pinecone-database/pinecone";
import { OpenAIEmbeddings } from "@langchain/openai";
import dotenv from "dotenv";

dotenv.config();

let pineconeClient: Pinecone | null = null;
let embeddingsInstance: OpenAIEmbeddings | null = null;

export function getPinecone(): Pinecone {
  if (!pineconeClient) {
    pineconeClient = new Pinecone({
      apiKey: process.env.PINECONE_API_KEY ?? "",
    });
  }
  return pineconeClient;
}

export function getEmbeddings(): OpenAIEmbeddings {
  if (!embeddingsInstance) {
    embeddingsInstance = new OpenAIEmbeddings({
      modelName: "text-embedding-3-small",
      openAIApiKey: process.env.OPENAI_API_KEY,
    });
  }
  return embeddingsInstance;
}

export function getIndex() {
  const indexName = process.env.PINECONE_INDEX ?? "analyst";
  return getPinecone().index(indexName);
}
