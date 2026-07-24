import type { LiveTailConnectionState } from "@/features/live-tail/types/liveTail.types";

interface LiveTailHeaderProps {
  connectionState: LiveTailConnectionState;
  isLive: boolean;
  isPaused: boolean;
  canStart: boolean;
  onToggleLive: () => void;
  onTogglePaused: () => void;
  onClear: () => void;
}

const connectionClasses: Record<LiveTailConnectionState, string> = {
  connected: "bg-emerald-100 text-emerald-700",
  connecting: "bg-sky-100 text-sky-700",
  error: "bg-red-100 text-red-700",
  idle: "bg-slate-100 text-slate-700",
};

export function LiveTailHeader(props: LiveTailHeaderProps) {
  return (
    <header className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Live Tail</h1>
        <p className="mt-1 text-sm text-slate-500">
          Stream the latest logs from the active product scope.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${connectionClasses[props.connectionState]}`}
        >
          {props.connectionState.toUpperCase()}
        </span>
        <button
          type="button"
          onClick={props.onToggleLive}
          disabled={!props.canStart}
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {props.isLive ? "Stop" : "Start"}
        </button>
        <button
          type="button"
          onClick={props.onTogglePaused}
          disabled={!props.isLive}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 disabled:cursor-not-allowed disabled:text-slate-400"
        >
          {props.isPaused ? "Resume" : "Pause"}
        </button>
        <button
          type="button"
          onClick={props.onClear}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
        >
          Clear
        </button>
      </div>
    </header>
  );
}
