const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:4000";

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

type SSECallback = {
  onStep: (step: AgentStep) => void;
  onDone: (result: QueryResponse) => void;
  onError: (error: string) => void;
};

function getToken(): string | null {
  return localStorage.getItem("auth_token");
}

function authHeaders(): Record<string, string> {
  const token = getToken();
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  return headers;
}

export async function login(password: string): Promise<{ success: boolean; error?: string }> {
  const res = await fetch(`${API_BASE}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    return { success: false, error: data.error ?? "Login failed" };
  }

  const { token } = await res.json();
  localStorage.setItem("auth_token", token);
  return { success: true };
}

export function logout(): void {
  localStorage.removeItem("auth_token");
}

export function isAuthenticated(): boolean {
  return !!getToken();
}

export async function submitQuery(
  query: string,
  threadId: string | undefined,
  callbacks: SSECallback
): Promise<void> {
  const response = await fetch(`${API_BASE}/query`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ userId: "user-1", query, threadId }),
  });

  if (response.status === 401) {
    logout();
    callbacks.onError("Session expired. Please log in again.");
    window.location.reload();
    return;
  }

  if (!response.ok || !response.body) {
    callbacks.onError("Failed to connect to the API");
    return;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n\n");
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      const trimmed = line.replace(/^data: /, "").trim();
      if (!trimmed) continue;

      try {
        const event = JSON.parse(trimmed);
        if (event.type === "step") {
          callbacks.onStep(event.data);
        } else if (event.type === "done") {
          callbacks.onDone(event.data);
        } else if (event.type === "error") {
          callbacks.onError(event.data.message);
        }
      } catch {
        // skip malformed events
      }
    }
  }
}

export async function fetchThreads(): Promise<Thread[]> {
  const res = await fetch(`${API_BASE}/threads`, { headers: authHeaders() });
  if (!res.ok) return [];
  return res.json();
}

export async function fetchMessages(threadId: string): Promise<Message[]> {
  const res = await fetch(`${API_BASE}/threads/${threadId}/messages`, { headers: authHeaders() });
  if (!res.ok) return [];
  return res.json();
}
