export interface QueryRequest {
  userId: string;
  query: string;
  threadId?: string;
}

export interface Source {
  id: string;
  title: string;
  content: string;
  score: number;
}

export interface AgentStep {
  agent: string;
  input: string;
  output: string;
  durationMs: number;
}

export interface QueryResponse {
  threadId: string;
  report: string;
  sources: Source[];
  trace: AgentStep[];
}

export interface Thread {
  id: string;
  title: string;
  createdAt: string;
  lastQuery: string;
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  trace?: AgentStep[];
  sources?: Source[];
}

export type SSEEvent =
  | { type: "step"; data: AgentStep }
  | { type: "done"; data: QueryResponse };
