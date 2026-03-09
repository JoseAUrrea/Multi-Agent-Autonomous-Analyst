import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import type { GraphStateType } from "../state.js";
import { getModel } from "../clients/openai.js";

const SYSTEM_PROMPT = `You are a senior business data analyst. You receive a user query and a set of retrieved documents from the company's knowledge base.

Your job:
1. Identify the key data points and trends relevant to the query.
2. Perform reasoning over the data — compare, contrast, calculate, and draw conclusions.
3. If previous feedback from a critic is provided, address it specifically.

Output a thorough analysis in plain text. Be specific, cite data from the documents, and provide quantitative insights where possible.`;

export async function analystNode(
  state: GraphStateType
): Promise<Partial<GraphStateType>> {
  const { query, retrievedDocs, critique, iterations } = state;

  const docsContext = retrievedDocs
    .map((doc, i) => `[Document ${i + 1}] (score: ${doc.score.toFixed(3)})\n${doc.content}`)
    .join("\n\n");

  let userPrompt = `Query: ${query}\n\nRetrieved Documents:\n${docsContext}`;

  if (iterations > 0 && critique.feedback) {
    userPrompt += `\n\nPrevious critic feedback to address:\n${critique.feedback}`;
  }

  const model = getModel();
  const response = await model.invoke([
    new SystemMessage(SYSTEM_PROMPT),
    new HumanMessage(userPrompt),
  ]);

  const analysis = typeof response.content === "string"
    ? response.content
    : JSON.stringify(response.content);

  return { analysis, iterations: iterations + 1 };
}
