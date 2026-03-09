import { useState } from "react";
import { LogOut } from "lucide-react";
import { isAuthenticated, logout } from "./lib/api";
import LoginScreen from "./components/LoginScreen";
import QueryInput from "./components/QueryInput";
import ChatConversation from "./components/ChatConversation";
import Threads from "./components/Threads";
import AgentTraceViewer from "./components/AgentTraceViewer";
import ReportViewer from "./components/ReportViewer";

function App() {
  const [authed, setAuthed] = useState(isAuthenticated());

  if (!authed) {
    return <LoginScreen onSuccess={() => setAuthed(true)} />;
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden px-8 py-6">
      <div className="shrink-0 flex items-center justify-between mb-4">
        <div />
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
          Multi-Agent Autonomous Analyst
        </h1>
        <button
          onClick={() => { logout(); setAuthed(false); }}
          className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 transition-colors"
          title="Sign out"
        >
          <LogOut className="size-4" />
          Sign out
        </button>
      </div>

      <div className="flex flex-row gap-2 flex-1 min-h-0">
        <Threads />
        <div className="flex flex-1 flex-col gap-3 min-w-0 min-h-0">
          <ChatConversation />
          <ReportViewer />
          <QueryInput />
        </div>
        <AgentTraceViewer />
      </div>
    </div>
  );
}

export default App;
