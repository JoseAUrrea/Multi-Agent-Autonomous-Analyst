import { FileText } from "lucide-react";
import { useApp } from "../context/AppContext";

function ReportViewer() {
  const { lastReport } = useApp();

  if (!lastReport) return null;

  return (
    <div className="shrink-0 max-h-64 overflow-y-auto border border-slate-300 rounded-lg p-6 text-left">
      <div className="flex items-center gap-2 mb-4">
        <FileText className="size-5 text-blue-600" />
        <h2 className="text-lg font-bold">Generated Report</h2>
      </div>

      <div className="prose prose-sm max-w-none whitespace-pre-wrap text-sm">
        {lastReport.report}
      </div>

      {lastReport.sources.length > 0 && (
        <div className="mt-6 pt-4 border-t border-slate-200">
          <h3 className="text-sm font-semibold mb-2">Sources</h3>
          <div className="flex flex-col gap-2">
            {lastReport.sources.map((source, idx) => (
              <div
                key={source.id ?? idx}
                className="text-xs border border-slate-200 rounded p-2 bg-slate-50"
              >
                <span className="font-medium">{source.title}</span>
                <span className="text-slate-400 ml-2">
                  (relevance: {(source.score * 100).toFixed(0)}%)
                </span>
                <p className="text-slate-500 mt-1 line-clamp-2">{source.content}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default ReportViewer;
