import { buildGraph } from "./graph.js";
import type { RetrievedDoc, Critique } from "./state.js";

export type { RetrievedDoc, Critique };

export interface AgentStep {
  agent: string;
  input: string;
  output: string;
  durationMs: number;
}

export interface RunGraphResult {
  report: string;
  sources: RetrievedDoc[];
  trace: AgentStep[];
}

export async function runGraph(query: string): Promise<RunGraphResult> {
  const app = buildGraph();
  const trace: AgentStep[] = [];

  let finalState = { report: "", retrievedDocs: [] as RetrievedDoc[], critique: { pass: false, feedback: "" } as Critique };

  for await (const event of await app.stream(
    { query },
    { streamMode: "updates" }
  )) {
    for (const [nodeName, update] of Object.entries(event)) {
      const nodeUpdate = update as Record<string, unknown>;
      const step: AgentStep = {
        agent: nodeName,
        input: query,
        output: summarizeOutput(nodeName, nodeUpdate),
        durationMs: 0,
      };
      trace.push(step);

      if (nodeName === "reporter" && typeof nodeUpdate.report === "string") {
        finalState.report = nodeUpdate.report;
      }
      if (nodeName === "retriever" && Array.isArray(nodeUpdate.retrievedDocs)) {
        finalState.retrievedDocs = nodeUpdate.retrievedDocs as RetrievedDoc[];
      }
      if (nodeName === "critic" && nodeUpdate.critique) {
        finalState.critique = nodeUpdate.critique as Critique;
      }
    }
  }

  return {
    report: finalState.report,
    sources: finalState.retrievedDocs,
    trace,
  };
}

function summarizeOutput(
  nodeName: string,
  update: Record<string, unknown>
): string {
  switch (nodeName) {
    case "retriever": {
      const docs = update.retrievedDocs as RetrievedDoc[] | undefined;
      return docs ? `Retrieved ${docs.length} documents` : "No documents found";
    }
    case "analyst":
      return typeof update.analysis === "string"
        ? update.analysis.slice(0, 200) + "..."
        : "Analysis produced";
    case "reporter":
      return typeof update.report === "string"
        ? update.report.slice(0, 200) + "..."
        : "Report generated";
    case "critic": {
      const c = update.critique as Critique | undefined;
      return c ? `${c.pass ? "PASS" : "NEEDS REVISION"}: ${c.feedback}` : "Evaluated";
    }
    default:
      return JSON.stringify(update).slice(0, 200);
  }
}

export async function* runGraphStreaming(
  query: string
): AsyncGenerator<{ type: "step" | "done"; data: AgentStep | RunGraphResult }> {
  const app = buildGraph();
  const trace: AgentStep[] = [];

  let finalState = { report: "", retrievedDocs: [] as RetrievedDoc[], critique: { pass: false, feedback: "" } as Critique };

  for await (const event of await app.stream(
    { query },
    { streamMode: "updates" }
  )) {
    for (const [nodeName, update] of Object.entries(event)) {
      const nodeUpdate = update as Record<string, unknown>;
      const step: AgentStep = {
        agent: nodeName,
        input: query,
        output: summarizeOutput(nodeName, nodeUpdate),
        durationMs: 0,
      };
      trace.push(step);

      if (nodeName === "reporter" && typeof nodeUpdate.report === "string") {
        finalState.report = nodeUpdate.report;
      }
      if (nodeName === "retriever" && Array.isArray(nodeUpdate.retrievedDocs)) {
        finalState.retrievedDocs = nodeUpdate.retrievedDocs as RetrievedDoc[];
      }
      if (nodeName === "critic" && nodeUpdate.critique) {
        finalState.critique = nodeUpdate.critique as Critique;
      }

      yield { type: "step", data: step };
    }
  }

  yield {
    type: "done",
    data: {
      report: finalState.report,
      sources: finalState.retrievedDocs,
      trace,
    },
  };
}
