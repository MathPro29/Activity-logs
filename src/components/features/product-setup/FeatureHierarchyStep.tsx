import { Button, Card, Empty, Input, Select, Tree } from "antd";
import type { TreeDataNode } from "antd";
import {
  CompressOutlined,
  ExpandOutlined,
  PlusOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import type {
  FeatureNode,
  ProjectInfo,
} from "@/features/product-setup/types/productSetup.types";
import { useFeatureHierarchyEditor } from "@/features/product-setup/hooks/useFeatureHierarchyEditor";
import { FeatureEditorModal } from "./FeatureEditorModal";
import { FeatureTreeNodeTitle } from "./FeatureTreeNodeTitle";

interface FeatureHierarchyStepProps {
  projects: ProjectInfo[];
  features: FeatureNode[];
  onChange: (features: FeatureNode[]) => void;
}

export function FeatureHierarchyStep({
  projects,
  features,
  onChange,
}: FeatureHierarchyStepProps) {
  const editor = useFeatureHierarchyEditor(projects, features, onChange);

  const buildTreeData = (
    nodes: FeatureNode[],
    parentId: string | number | null = null,
  ): TreeDataNode[] =>
    nodes
      .filter(
        (node) =>
          String(node.parent_id ?? "") === String(parentId ?? ""),
      )
      .filter(
        (node) =>
          !editor.searchQuery ||
          node.category_name
            .toLowerCase()
            .includes(editor.searchQuery.toLowerCase()) ||
          node.category_code
            .toLowerCase()
            .includes(editor.searchQuery.toLowerCase()),
      )
      .map((node) => {
        const nodeId = node.category_id ?? node.id;
        const children = buildTreeData(nodes, nodeId);
        return {
          key: nodeId,
          title: (
            <FeatureTreeNodeTitle
              node={node}
              nodeId={nodeId}
              hasChildren={children.length > 0}
              onAdd={editor.openAddModal}
              onEdit={editor.openEditModal}
              onDelete={editor.deleteNode}
            />
          ),
          children: children.length ? children : undefined,
        };
      });
  const treeData = buildTreeData(editor.currentProjectFeatures);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-bold text-zinc-900">
          Step 3: Create Features &amp; Sub Features
        </h2>
        <p className="text-sm text-zinc-500 mt-1">
          Build the Feature Hierarchy for each project (Project ? Feature ? Sub
          Feature).
        </p>
      </div>
      <Card className="border-zinc-200 shadow-sm rounded-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 pb-4 border-b border-zinc-200">
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold text-zinc-700">
              Select Project:
            </span>
            <Select
              value={editor.selectedProjectId}
              onChange={editor.setSelectedProjectId}
              className="w-56"
              options={projects.map((project) => ({
                value: project.project_id ?? project.id,
                label: (
                  <span className="font-medium">
                    {project.project_name}{" "}
                    <span className="font-mono text-xs text-zinc-400">
                      ({project.project_code})
                    </span>
                  </span>
                ),
              }))}
            />
          </div>
          <div className="flex items-center gap-2">
            <Input
              prefix={<SearchOutlined className="text-zinc-400" />}
              placeholder="Search features..."
              value={editor.searchQuery}
              onChange={(event) => editor.setSearchQuery(event.target.value)}
              className="w-48"
              size="small"
              allowClear
            />
            <Button
              size="small"
              icon={<ExpandOutlined />}
              onClick={editor.expandAll}
            >
              Expand All
            </Button>
            <Button
              size="small"
              icon={<CompressOutlined />}
              onClick={editor.collapseAll}
            >
              Collapse All
            </Button>
            <Button
              type="primary"
              size="small"
              icon={<PlusOutlined />}
              onClick={() => editor.openAddModal(null)}
              className="bg-zinc-900 hover:bg-zinc-800"
            >
              Add Root Feature
            </Button>
          </div>
        </div>
        {treeData.length ? (
          <Tree
            treeData={treeData}
            expandedKeys={editor.expandedKeys}
            onExpand={editor.setExpandedKeys}
            className="feature-tree bg-transparent"
            showLine={{ showLeafIcon: false }}
          />
        ) : (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={
              <span>
                No features created for{" "}
                <strong>{editor.currentProject?.project_name}</strong> yet.
              </span>
            }
          >
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => editor.openAddModal(null)}
              className="bg-zinc-900 hover:bg-zinc-800"
            >
              Add First Feature
            </Button>
          </Empty>
        )}
      </Card>
      <FeatureEditorModal editor={editor} />
    </div>
  );
}
