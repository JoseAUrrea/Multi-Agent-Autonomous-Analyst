import { useRef, useEffect } from "react";
import { Loader2 } from "lucide-react";
import { useApp } from "../context/AppContext";

function ChatConversation() {
  const { messages, isLoading } = useApp();
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  return (
    <div className="flex flex-1 flex-col gap-3 min-h-0 border border-slate-300 p-4 rounded-lg overflow-y-auto">
      {messages.length === 0 && !isLoading && (
        <div className="flex-1 flex items-center justify-center text-slate-400 text-sm">
          Submit a query to get started
        </div>
      )}

      {messages.map((message) => (
        <div
          key={message.id}
          className={`
            flex flex-col gap-1 max-w-[75%] text-wrap
            ${message.role === "user" ? "self-end" : "self-start"}
            ${message.role === "user" ? "bg-blue-500 text-white" : "bg-slate-100 text-black"}
            px-4 py-2 rounded-lg text-sm text-left whitespace-pre-wrap
          `}
        >
          {message.content}
          {message.sources && message.sources.length > 0 && (
            <div className="mt-2 pt-2 border-t border-slate-200 text-xs opacity-75">
              {message.sources.length} source(s) referenced
            </div>
          )}
        </div>
      ))}

      {isLoading && (
        <div className="self-start flex items-center gap-2 text-slate-400 text-sm px-4 py-2">
          <Loader2 className="size-4 animate-spin" />
          Agents working...
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}

export default ChatConversation;
