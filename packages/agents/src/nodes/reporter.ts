import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import type { GraphStateType } from "../state.js";
import { getModel } from "../clients/openai.js";

const SYSTEM_PROMPT = `You are a professional report writer for business executives. You receive an analysis from a data analyst and must produce a polished, human-readable report.

Format the report with:
- An executive summary (2-3 sentences)
- Key findings (bulleted list)
- Detailed analysis (paragraphs with data references)
- Recommendations (actionable next steps)

Use clear, concise business language. Avoid jargon where possible.`;

export async function reporterNode(
  state: GraphStateType
): Promise<Partial<GraphStateType>> {
  const { query, analysis } = state;

  const model = getModel();
  const response = await model.invoke([
    new SystemMessage(SYSTEM_PROMPT),
    new HumanMessage(
      `Original query: ${query}\n\nAnalysis to format into a report:\n${analysis}`
    ),
  ]);

  const report = typeof response.content === "string"
    ? response.content
    : JSON.stringify(response.content);

  return { report };
}
