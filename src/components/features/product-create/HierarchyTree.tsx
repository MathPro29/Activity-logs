import { useMemo, useState } from "react";
import { Button, Empty, message } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import type { DragEndEvent } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useHierarchyStore } from "@/store/useHierarchyStore";
import {
  visibleNodes,
  treeStats,
  importHierarchy,
  exportHierarchy,
} from "@/utils/hierarchy";
import { TreeNode } from "./TreeNode";
import { InlineEditor } from "./InlineEditor";
import { SearchToolbar } from "./SearchToolbar";
import { StatisticsCard } from "./StatisticsCard";

const ROW_HEIGHT = 48;
const OVERSCAN = 12;
export function HierarchyTree() {
  const store = useHierarchyStore();
  const [query, setQuery] = useState("");
  const [scrollTop, setScrollTop] = useState(0);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );
  const visible = useMemo(
    () => visibleNodes(store.nodes, store.expandedIds, query),
    [store.nodes, store.expandedIds, query],
  );
  const start = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - OVERSCAN);
  const count = Math.ceil(620 / ROW_HEIGHT) + OVERSCAN * 2;
  const rendered = visible.slice(start, start + count);
  const stats = treeStats(store.nodes);
  const cancelEdit = (id: string) => {
    const node = store.nodes.find((item) => item.id === id);
    if (node && !node.name) store.remove(id);
    else store.setEditing(null);
  };
  const dragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const moving = store.nodes.find((node) => node.id === active.id);
    const target = store.nodes.find((node) => node.id === over.id);
    if (!moving || !target) return;
    if (moving.kind === "feature" && target.kind === "project")
      store.reparent(moving.id, target.id);
    else store.reparent(moving.id, target.parentId, target.id);
  };
  const download = () => {
    const blob = new Blob(
      [JSON.stringify(exportHierarchy(store.nodes), null, 2)],
      { type: "application/json" },
    );
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "product-hierarchy.json";
    anchor.click();
    URL.revokeObjectURL(url);
  };
  return (
    <section className="hierarchy-builder">
      <div className="hierarchy-builder__heading">
        <div>
          <h2>Hierarchy builder</h2>
          <p>Build projects and nested features before creating the product.</p>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => store.add(null)}
        >
          Add project
        </Button>
      </div>
      <StatisticsCard {...stats} />
      <SearchToolbar
        query={query}
        canUndo={store.past.length > 0}
        canRedo={store.future.length > 0}
        onQuery={setQuery}
        onExpand={store.expandAll}
        onCollapse={store.collapseAll}
        onUndo={store.undo}
        onRedo={store.redo}
        onImport={(value) => {
          try {
            store.replace(importHierarchy(value));
            message.success("Hierarchy imported");
          } catch (error) {
            message.error(
              error instanceof Error
                ? error.message
                : "Could not import hierarchy",
            );
          }
        }}
        onExport={download}
      />
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={dragEnd}
      >
        <div
          className="hierarchy-viewport"
          onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
        >
          {visible.length === 0 && (
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={
                query ? "No matching nodes" : "Add your first project to begin"
              }
            />
          )}
          <div style={{ height: start * ROW_HEIGHT }} />
          <SortableContext
            items={rendered.map((node) => node.id)}
            strategy={verticalListSortingStrategy}
          >
            {rendered.map((node) =>
              store.editingId === node.id ? (
                <InlineEditor
                  key={node.id}
                  node={node}
                  nodes={store.nodes}
                  onSave={(name, code) => store.rename(node.id, name, code)}
                  onCancel={() => cancelEdit(node.id)}
                />
              ) : (
                <TreeNode
                  key={node.id}
                  node={node}
                  expanded={store.expandedIds.includes(node.id)}
                  hasChildren={store.nodes.some(
                    (item) => item.parentId === node.id,
                  )}
                  onToggle={() => store.toggle(node.id)}
                  onAdd={() => store.add(node.id)}
                  onRename={() => store.setEditing(node.id)}
                  onDuplicate={() => store.duplicate(node.id)}
                  onDelete={() => store.remove(node.id)}
                  onMove={(direction) => store.move(node.id, direction)}
                />
              ),
            )}
          </SortableContext>
          <div
            style={{
              height:
                Math.max(0, visible.length - start - rendered.length) *
                ROW_HEIGHT,
            }}
          />
        </div>
      </DndContext>
    </section>
  );
}
