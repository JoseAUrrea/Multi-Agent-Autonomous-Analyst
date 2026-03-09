import { Bot, Search, FileText, ShieldCheck, Loader2 } from "lucide-react";
import { useApp } from "../context/AppContext";

const AGENT_META: Record<string, { label: string; icon: typeof Bot }> = {
  retriever: { label: "Retriever", icon: Search },
  analyst: { label: "Analyst", icon: Bot },
  reporter: { label: "Reporter", icon: FileText },
  critic: { label: "Critic", icon: ShieldCheck },
};

function AgentTraceViewer() {
  const { traceSteps, isLoading } = useApp();

  return (
    <div className="flex shrink-0 w-64 flex-col gap-3 min-h-0 border border-slate-300 p-4 rounded-lg overflow-y-auto">
      <h2 className="text-lg font-bold">Agent Trace</h2>

      {traceSteps.length === 0 && !isLoading && (
        <p className="text-sm text-slate-400">No trace yet</p>
      )}

      {traceSteps.map((step, idx) => {
        const meta = AGENT_META[step.agent] ?? { label: step.agent, icon: Bot };
        const Icon = meta.icon;
        return (
          <div
            key={idx}
            className="flex flex-col gap-1 border border-slate-200 p-3 rounded-lg bg-white text-left"
          >
            <div className="flex items-center gap-2 font-medium text-sm">
              <Icon className="size-4 text-blue-600 shrink-0" />
              {meta.label}
            </div>
            <p className="text-xs text-slate-500 line-clamp-3">{step.output}</p>
          </div>
        );
      })}

      {isLoading && (
        <div className="flex items-center gap-2 text-slate-400 text-sm">
          <Loader2 className="size-4 animate-spin" />
          Running...
        </div>
      )}
    </div>
  );
}

export default AgentTraceViewer;
