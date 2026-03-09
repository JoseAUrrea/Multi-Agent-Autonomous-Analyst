import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import type { GraphStateType, Critique } from "../state.js";
import { getModel } from "../clients/openai.js";

const SYSTEM_PROMPT = `You are a quality assurance critic for business reports. You evaluate reports for:
1. Accuracy — does the report faithfully represent the source data?
2. Completeness — does it address all aspects of the original query?
3. Actionability — does it provide concrete recommendations?
4. Clarity — is it well-structured and easy to understand?

Respond ONLY with valid JSON in this exact format:
{
  "pass": true/false,
  "feedback": "your feedback here"
}

Set "pass" to true if the report meets all quality criteria. Set "pass" to false and provide specific feedback if improvements are needed.`;

export async function criticNode(
  state: GraphStateType
): Promise<Partial<GraphStateType>> {
  const { query, report, retrievedDocs } = state;

  const docsContext = retrievedDocs
    .map((doc, i) => `[Document ${i + 1}]\n${doc.content}`)
    .join("\n\n");

  const model = getModel();
  const response = await model.invoke([
    new SystemMessage(SYSTEM_PROMPT),
    new HumanMessage(
      `Original query: ${query}\n\nSource documents:\n${docsContext}\n\nReport to evaluate:\n${report}`
    ),
  ]);

  const raw = typeof response.content === "string"
    ? response.content
    : JSON.stringify(response.content);

  let critique: Critique;
  try {
    critique = JSON.parse(raw);
  } catch {
    critique = { pass: true, feedback: "Unable to parse critique — accepting report." };
  }

  return { critique };
}
