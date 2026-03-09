import { useState } from "react";
import { Lock, LogIn } from "lucide-react";
import { login } from "../lib/api";

interface LoginScreenProps {
  onSuccess: () => void;
}

function LoginScreen({ onSuccess }: LoginScreenProps) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim() || loading) return;

    setLoading(true);
    setError("");

    const result = await login(password);
    if (result.success) {
      onSuccess();
    } else {
      setError(result.error ?? "Invalid password");
    }
    setLoading(false);
  };

  return (
    <div className="flex items-center justify-center h-screen bg-slate-50">
      <div className="w-full max-w-sm p-8 bg-white rounded-xl border border-slate-200 shadow-sm">
        <div className="flex flex-col items-center gap-2 mb-6">
          <Lock className="size-8 text-blue-600" />
          <h1 className="text-xl font-bold text-gray-900">
            Multi-Agent Analyst
          </h1>
          <p className="text-sm text-slate-500 text-center">
            Enter the demo password to continue
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Demo password"
            disabled={loading}
            className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm
              focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
              disabled:opacity-50"
          />

          {error && (
            <p className="text-sm text-red-500">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading || !password.trim()}
            className="flex items-center justify-center gap-2 w-full rounded-lg bg-blue-600
              px-4 py-2.5 text-sm text-white font-medium
              hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed
              transition-colors"
          >
            <LogIn className="size-4" />
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default LoginScreen;
