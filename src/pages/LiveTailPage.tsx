import { LiveLogList } from "@/components/features/live-tail/LiveLogList";
import { LiveTailHeader } from "@/components/features/live-tail/LiveTailHeader";
import { LiveTailScopeFilters } from "@/components/features/live-tail/LiveTailScopeFilters";
import { useLiveTail } from "@/features/live-tail/hooks/useLiveTail";

export function LiveTailPage() {
  const liveTail = useLiveTail();

  return (
    <main className="space-y-6">
      <LiveTailHeader
        connectionState={liveTail.connectionState}
        isLive={liveTail.isLive}
        isPaused={liveTail.isPaused}
        canStart={Boolean(liveTail.selectedProductId)}
        onToggleLive={liveTail.toggleLive}
        onTogglePaused={liveTail.togglePaused}
        onClear={liveTail.clearLogs}
      />
      <LiveTailScopeFilters
        products={liveTail.products}
        environments={liveTail.environments}
        selectedProductId={liveTail.selectedProductId}
        selectedEnvironmentId={liveTail.selectedEnvironmentId}
        isLoadingProducts={liveTail.isLoadingProducts}
        logCount={liveTail.logs.length}
        onProductChange={liveTail.selectProduct}
        onEnvironmentChange={liveTail.selectEnvironment}
      />
      {liveTail.errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {liveTail.errorMessage}
        </div>
      )}
      <LiveLogList
        logs={liveTail.logs}
        hasProduct={Boolean(liveTail.selectedProductId)}
      />
    </main>
  );
}
