import type { LiveLog } from "@/features/live-tail/types/liveTail.types";
import { liveLogLevelClass } from "@/features/live-tail/utils/liveTailNormalizer";

interface LiveLogListProps {
  logs: LiveLog[];
  hasProduct: boolean;
}

export function LiveLogList({ logs, hasProduct }: LiveLogListProps) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {logs.length === 0 ? (
        <div className="px-6 py-16 text-center text-sm text-slate-500">
          {hasProduct ? "No logs yet" : "Select a product and start live tail"}
        </div>
      ) : (
        <div className="max-h-[70vh] overflow-auto">
          {logs.map((log) => (
            <article
              key={`${log.logId}-${log.timestamp ?? ""}`}
              className="border-b border-slate-100 px-6 py-4 last:border-b-0"
            >
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded bg-slate-100 px-2 py-1 font-mono text-slate-700">
                  {log.timestamp ? new Date(log.timestamp).toLocaleString() : "-"}
                </span>
                <span
                  className={`rounded px-2 py-1 font-semibold ${liveLogLevelClass(log.level)}`}
                >
                  {(log.level || "INFO").toUpperCase()}
                </span>
                {log.logType && (
                  <span className="rounded bg-slate-100 px-2 py-1 text-slate-700">
                    {log.logType}
                  </span>
                )}
                {(log.method || log.path) && (
                  <span className="text-slate-500">
                    {`${log.method || "LOG"} ${log.path || ""}`.trim()}
                  </span>
                )}
              </div>
              <div className="mt-2 whitespace-pre-wrap break-words font-mono text-sm text-slate-900">
                {log.message || JSON.stringify(log.raw)}
              </div>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                {log.traceId && <span>trace: {log.traceId}</span>}
                {log.requestId && <span>request: {log.requestId}</span>}
                {typeof log.statusCode === "number" && (
                  <span>status: {log.statusCode}</span>
                )}
                {typeof log.latencyMs === "number" && (
                  <span>latency: {log.latencyMs} ms</span>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
