import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import {
  submitQuery,
  fetchThreads,
  fetchMessages,
  type Thread,
  type Message,
  type AgentStep,
  type QueryResponse,
} from "../lib/api";

interface AppState {
  threads: Thread[];
  activeThreadId: string | null;
  messages: Message[];
  traceSteps: AgentStep[];
  isLoading: boolean;
  lastReport: QueryResponse | null;

  sendQuery: (query: string) => Promise<void>;
  loadThreads: () => Promise<void>;
  selectThread: (threadId: string) => Promise<void>;
  startNewThread: () => void;
}

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [threads, setThreads] = useState<Thread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [traceSteps, setTraceSteps] = useState<AgentStep[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [lastReport, setLastReport] = useState<QueryResponse | null>(null);

  const loadThreads = useCallback(async () => {
    const data = await fetchThreads();
    setThreads(data);
  }, []);

  const selectThread = useCallback(async (threadId: string) => {
    setActiveThreadId(threadId);
    const msgs = await fetchMessages(threadId);
    setMessages(msgs);
    setTraceSteps([]);
    setLastReport(null);
  }, []);

  const startNewThread = useCallback(() => {
    setActiveThreadId(null);
    setMessages([]);
    setTraceSteps([]);
    setLastReport(null);
  }, []);

  const sendQuery = useCallback(
    async (query: string) => {
      setIsLoading(true);
      setTraceSteps([]);
      setLastReport(null);

      const userMessage: Message = {
        id: crypto.randomUUID(),
        role: "user",
        content: query,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, userMessage]);

      await submitQuery(query, activeThreadId ?? undefined, {
        onStep(step) {
          setTraceSteps((prev) => [...prev, step]);
        },
        onDone(result) {
          setActiveThreadId(result.threadId);
          setLastReport(result);

          const assistantMessage: Message = {
            id: crypto.randomUUID(),
            role: "assistant",
            content: result.report,
            timestamp: new Date().toISOString(),
            trace: result.trace,
            sources: result.sources,
          };
          setMessages((prev) => [...prev, assistantMessage]);
          setIsLoading(false);

          loadThreads();
        },
        onError(error) {
          const errorMessage: Message = {
            id: crypto.randomUUID(),
            role: "assistant",
            content: `Error: ${error}`,
            timestamp: new Date().toISOString(),
          };
          setMessages((prev) => [...prev, errorMessage]);
          setIsLoading(false);
        },
      });
    },
    [activeThreadId, loadThreads]
  );

  return (
    <AppContext.Provider
      value={{
        threads,
        activeThreadId,
        messages,
        traceSteps,
        isLoading,
        lastReport,
        sendQuery,
        loadThreads,
        selectThread,
        startNewThread,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppState {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within AppProvider");
  return context;
}
