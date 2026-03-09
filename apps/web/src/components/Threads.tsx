import { useState, useEffect } from "react";
import { PanelLeftOpen, PanelRightOpen, Plus } from "lucide-react";
import { useApp } from "../context/AppContext";

function Threads() {
  const [collapsed, setCollapsed] = useState(false);
  const { threads, activeThreadId, loadThreads, selectThread, startNewThread } = useApp();

  useEffect(() => {
    loadThreads();
  }, [loadThreads]);

  return (
    <div className={`shrink-0 ${collapsed ? "w-auto" : "w-64"}`}>
      {collapsed ? (
        <button
          onClick={() => setCollapsed(false)}
          className="p-4 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
        >
          <PanelLeftOpen className="size-5" />
        </button>
      ) : (
        <div className="flex flex-col gap-2 h-full min-h-0 border border-slate-300 p-4 rounded-lg bg-slate-50 overflow-y-auto">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setCollapsed(true)}
              className="flex items-center gap-2 text-lg font-bold"
            >
              <PanelRightOpen className="size-5" /> Threads
            </button>
            <button
              onClick={startNewThread}
              className="p-1 rounded hover:bg-slate-200 transition-colors"
              title="New thread"
            >
              <Plus className="size-4" />
            </button>
          </div>

          <div className="border-b border-slate-300" />

          {threads.length === 0 && (
            <p className="text-sm text-slate-400 py-2">No threads yet</p>
          )}

          {threads.map((thread) => (
            <div key={thread.id}>
              <button
                onClick={() => selectThread(thread.id)}
                className={`
                  w-full text-left p-2 rounded-lg text-sm transition-colors
                  ${activeThreadId === thread.id
                    ? "bg-blue-100 text-blue-800"
                    : "hover:bg-slate-100"
                  }
                `}
              >
                <p className="font-medium truncate">{thread.title}</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {new Date(thread.createdAt).toLocaleDateString()}
                </p>
              </button>
              <div className="border-b border-slate-300" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Threads;
