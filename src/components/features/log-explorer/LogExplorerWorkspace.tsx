import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react";
import { SearchPanel } from "./SearchPanel";
import { LogList } from "./LogList";
import { RawLogInspector } from "./RawLogInspector";
import type { LogExplorerController } from "@/features/log-explorer/hooks/useLogExplorerController";

function startInspectorResize(
  event: ReactPointerEvent<HTMLDivElement>,
  controller: LogExplorerController,
) {
  const startX = event.clientX;
  const startWidth = controller.explorer.inspectorWidth;
  const move = (moveEvent: PointerEvent) =>
    controller.explorer.setInspectorWidth(
      Math.max(360, Math.min(760, startWidth + startX - moveEvent.clientX)),
    );
  const stop = () => {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", stop);
  };
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", stop);
}

export function LogExplorerWorkspace({
  controller,
}: {
  controller: LogExplorerController;
}) {
  const { explorer } = controller;
  return (
    <div
      className={`log-explorer-shell ${!explorer.filtersOpen ? "filters-collapsed" : ""} ${!explorer.inspectorOpen ? "inspector-collapsed" : ""}`}
      style={
        {
          "--inspector-width": `${explorer.inspectorWidth}px`,
        } as CSSProperties
      }
    >
      {explorer.filtersOpen && (
        <SearchPanel
          query={controller.query}
          productId={controller.selectedProductId}
          projectId={controller.projectId}
          environmentId={controller.environmentId}
          categoryId={controller.categoryId}
          subFeatureId={controller.subFeatureId}
          products={controller.products}
          projects={controller.projects}
          environments={controller.environments}
          categories={controller.categories}
          subFeatures={controller.subFeatures}
          timeRange={controller.timeRange}
          rules={controller.rules}
          loading={controller.isLoading}
          dirty={controller.filtersDirty}
          onQueryChange={controller.setQuery}
          onProductChange={controller.changeProduct}
          onProjectChange={controller.setProjectId}
          onEnvironmentChange={controller.setEnvironmentId}
          onCategoryChange={controller.setCategoryId}
          onSubFeatureChange={controller.setSubFeatureId}
          onTimeRangeChange={controller.setTimeRange}
          onRulesChange={controller.setRules}
          onSearch={controller.applyFilters}
          onClear={controller.clearFilters}
        />
      )}
      <LogList
        records={controller.records}
        total={controller.total}
        loading={controller.isLoading || controller.isFetchingNextPage}
        hasMore={controller.hasNextPage}
        query={controller.submittedQuery}
        activeId={explorer.selectedId}
        selectedIds={explorer.selectedIds}
        columns={explorer.columns}
        favorites={controller.favoriteFields}
        onFavoriteReorder={controller.reorderFavoriteFields}
        onSelect={explorer.select}
        onToggle={explorer.toggleSelected}
        onColumnsChange={explorer.setColumns}
        onLoadMore={controller.loadMore}
        onOpen={() => {
          explorer.setInspectorOpen(true);
          explorer.setInspectorFullscreen(true);
        }}
      />
      {explorer.inspectorOpen && (
        <div className="log-inspector-wrap">
          <div
            className="log-inspector-resizer"
            role="separator"
            aria-orientation="vertical"
            onPointerDown={(event) => startInspectorResize(event, controller)}
          />
          <RawLogInspector
            record={controller.selectedRecord}
            productId={controller.selectedProductId}
            fullscreen={explorer.inspectorFullscreen}
            onFullscreen={explorer.setInspectorFullscreen}
            onClose={() => explorer.setInspectorOpen(false)}
            onAddRule={controller.addRule}
          />
        </div>
      )}
    </div>
  );
}
