import { StateGraph, END } from "@langchain/langgraph";
import { GraphState, type GraphStateType } from "./state.js";
import { retrieverNode } from "./nodes/retriever.js";
import { analystNode } from "./nodes/analyst.js";
import { reporterNode } from "./nodes/reporter.js";
import { criticNode } from "./nodes/critic.js";

const MAX_ITERATIONS = 3;

function shouldRetry(state: GraphStateType): "analyst" | typeof END {
  if (!state.critique.pass && state.iterations < MAX_ITERATIONS) {
    return "analyst";
  }
  return END;
}

export function buildGraph() {
  const graph = new StateGraph(GraphState)
    .addNode("retriever", retrieverNode)
    .addNode("analyst", analystNode)
    .addNode("reporter", reporterNode)
    .addNode("critic", criticNode)
    .addEdge("__start__", "retriever")
    .addEdge("retriever", "analyst")
    .addEdge("analyst", "reporter")
    .addEdge("reporter", "critic")
    .addConditionalEdges("critic", shouldRetry);

  return graph.compile();
}
