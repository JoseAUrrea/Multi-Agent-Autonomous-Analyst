import { Annotation } from "@langchain/langgraph";

export interface RetrievedDoc {
  id: string;
  content: string;
  score: number;
  metadata: Record<string, unknown>;
}

export interface Critique {
  pass: boolean;
  feedback: string;
}

export const GraphState = Annotation.Root({
  query: Annotation<string>({
    reducer: (_prev, next) => next,
    default: () => "",
  }),
  retrievedDocs: Annotation<RetrievedDoc[]>({
    reducer: (_prev, next) => next,
    default: () => [],
  }),
  analysis: Annotation<string>({
    reducer: (_prev, next) => next,
    default: () => "",
  }),
  report: Annotation<string>({
    reducer: (_prev, next) => next,
    default: () => "",
  }),
  critique: Annotation<Critique>({
    reducer: (_prev, next) => next,
    default: () => ({ pass: false, feedback: "" }),
  }),
  iterations: Annotation<number>({
    reducer: (_prev, next) => next,
    default: () => 0,
  }),
});

export type GraphStateType = typeof GraphState.State;
