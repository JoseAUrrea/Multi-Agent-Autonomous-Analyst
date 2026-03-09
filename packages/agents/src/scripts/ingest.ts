import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import { Pinecone } from "@pinecone-database/pinecone";
import { OpenAIEmbeddings } from "@langchain/openai";

dotenv.config({ path: path.resolve(__dirname, "../../../../.env") });

const SAMPLE_DIR = path.join(__dirname, "sample-data");
const CHUNK_SIZE = 500;

interface Chunk {
  id: string;
  text: string;
  metadata: { source: string; title: string; chunkIndex: number; text: string };
}

function chunkText(text: string, source: string, title: string): Chunk[] {
  const sentences = text.split(/(?<=[.!?\n])\s+/);
  const chunks: Chunk[] = [];
  let current = "";
  let chunkIndex = 0;

  for (const sentence of sentences) {
    if ((current + sentence).length > CHUNK_SIZE && current.length > 0) {
      chunks.push({
        id: `${source}-${chunkIndex}`,
        text: current.trim(),
        metadata: { source, title, chunkIndex, text: current.trim() },
      });
      chunkIndex++;
      current = "";
    }
    current += sentence + " ";
  }

  if (current.trim()) {
    chunks.push({
      id: `${source}-${chunkIndex}`,
      text: current.trim(),
      metadata: { source, title, chunkIndex, text: current.trim() },
    });
  }

  return chunks;
}

async function main() {
  const apiKey = process.env.PINECONE_API_KEY;
  const indexName = process.env.PINECONE_INDEX ?? "analyst";
  const openaiKey = process.env.OPENAI_API_KEY;

  if (!apiKey || !openaiKey) {
    console.error("Missing PINECONE_API_KEY or OPENAI_API_KEY in .env");
    process.exit(1);
  }

  const pc = new Pinecone({ apiKey });
  const embeddings = new OpenAIEmbeddings({
    modelName: "text-embedding-3-small",
    openAIApiKey: openaiKey,
  });

  const files: { filename: string; title: string }[] = [
    { filename: "q1-sales.txt", title: "Q1 2025 Sales Report" },
    { filename: "call-transcripts.txt", title: "Client Call Transcripts Q1 2025" },
    { filename: "team-kpis.txt", title: "Team Performance vs KPIs Q1 2025" },
  ];

  const allChunks: Chunk[] = [];
  for (const file of files) {
    const content = fs.readFileSync(path.join(SAMPLE_DIR, file.filename), "utf-8");
    const chunks = chunkText(content, file.filename, file.title);
    allChunks.push(...chunks);
    console.log(`Chunked ${file.filename}: ${chunks.length} chunks`);
  }

  console.log(`\nTotal chunks to embed: ${allChunks.length}`);
  console.log("Generating embeddings...");

  const texts = allChunks.map((c) => c.text);
  const vectors = await embeddings.embedDocuments(texts);

  console.log("Upserting to Pinecone...");

  const index = pc.index(indexName);
  const records = allChunks.map((chunk, i) => ({
    id: chunk.id,
    values: vectors[i],
    metadata: chunk.metadata,
  }));

  const BATCH_SIZE = 100;
  for (let i = 0; i < records.length; i += BATCH_SIZE) {
    const batch = records.slice(i, i + BATCH_SIZE);
    await index.upsert({ records: batch });
    console.log(`  Upserted batch ${Math.floor(i / BATCH_SIZE) + 1}/${Math.ceil(records.length / BATCH_SIZE)}`);
  }

  console.log(`\nDone! Ingested ${records.length} vectors into index "${indexName}".`);
}

main().catch(console.error);
