import { useState } from "react";
import { Send } from "lucide-react";
import { useApp } from "../context/AppContext";

function QueryInput() {
  const [query, setQuery] = useState("");
  const { sendQuery, isLoading } = useApp();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed || isLoading) return;
    setQuery("");
    await sendQuery(trimmed);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-row gap-2 items-center">
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Ask a question — e.g. 'Analyze Q1 sales trends'"
        disabled={isLoading}
        className="flex-1 rounded-lg border border-slate-300 px-4 py-3 text-sm
          focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
          disabled:opacity-50 disabled:cursor-not-allowed"
      />
      <button
        type="submit"
        disabled={isLoading || !query.trim()}
        className="shrink-0 rounded-lg bg-blue-600 px-4 py-3 text-white
          hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed
          transition-colors"
      >
        <Send className="size-5" />
      </button>
    </form>
  );
}

export default QueryInput;
