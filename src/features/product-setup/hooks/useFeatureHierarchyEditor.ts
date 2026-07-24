import { useRef, useState } from "react";
import type { Key } from "react";
import { message } from "antd";
import type { FeatureNode, ProjectInfo } from "../types/productSetup.types";
import { toCode } from "../utils/hierarchyValidator";

interface FeatureDraft {
  name: string;
  code: string;
  description: string;
}

const emptyDraft: FeatureDraft = {
  name: "",
  code: "",
  description: "",
};

export function useFeatureHierarchyEditor(
  projects: ProjectInfo[],
  features: FeatureNode[],
  onChange: (features: FeatureNode[]) => void,
) {
  const [selectedProjectId, setSelectedProjectId] = useState<string | number>(
    projects[0]?.project_id ?? projects[0]?.id ?? 1,
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedKeys, setExpandedKeys] = useState<Key[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNode, setEditingNode] = useState<FeatureNode | null>(null);
  const [parentTargetId, setParentTargetId] = useState<string | number | null>(
    null,
  );
  const [draft, setDraft] = useState<FeatureDraft>(emptyDraft);
  const localIdRef = useRef(0);
  const currentProject =
    projects.find(
      (project) => (project.project_id ?? project.id) === selectedProjectId,
    ) ?? projects[0];
  const currentProjectFeatures = features.filter(
    (feature) => String(feature.project_id) === String(selectedProjectId),
  );

  const openAddModal = (parentId: string | number | null = null) => {
    setEditingNode(null);
    setParentTargetId(parentId);
    setDraft(emptyDraft);
    setIsModalOpen(true);
  };
  const openEditModal = (node: FeatureNode) => {
    setEditingNode(node);
    setParentTargetId(node.parent_id);
    setDraft({
      name: node.category_name,
      code: node.category_code,
      description: node.description ?? "",
    });
    setIsModalOpen(true);
  };
  const saveModal = () => {
    if (!draft.name.trim()) return;
    const code = toCode(draft.name);
    if (editingNode) {
      const editingId = editingNode.category_id ?? editingNode.id;
      onChange(
        features.map((feature) =>
          (feature.category_id ?? feature.id) === editingId
            ? {
                ...feature,
                category_name: draft.name.trim(),
                category_code: code,
                description: draft.description.trim(),
                parent_id: parentTargetId,
              }
            : feature,
        ),
      );
      message.success("Feature updated");
    } else {
      localIdRef.current += 1;
      onChange([
        ...features,
        {
          id: `feat_${selectedProjectId}_${localIdRef.current}`,
          project_id: selectedProjectId,
          parent_id: parentTargetId,
          category_name: draft.name.trim(),
          category_code: code,
          description: draft.description.trim(),
          is_active: true,
          display_order: currentProjectFeatures.length + 1,
        },
      ]);
      message.success("Feature created");
    }
    setIsModalOpen(false);
  };
  const deleteNode = (node: FeatureNode) => {
    const id = node.category_id ?? node.id;
    const childIds = new Set<string | number>();
    const collectChildren = (parentId: string | number) => {
      features.forEach((feature) => {
        if (feature.parent_id === parentId) {
          const childId = feature.category_id ?? feature.id;
          childIds.add(childId);
          collectChildren(childId);
        }
      });
    };
    collectChildren(id);
    onChange(
      features.filter(
        (feature) =>
          (feature.category_id ?? feature.id) !== id &&
          !childIds.has(feature.category_id ?? feature.id),
      ),
    );
    message.info("Feature and sub-features removed");
  };

  return {
    selectedProjectId,
    searchQuery,
    expandedKeys,
    isModalOpen,
    editingNode,
    parentTargetId,
    draft,
    currentProject,
    currentProjectFeatures,
    setSelectedProjectId,
    setSearchQuery,
    setExpandedKeys,
    setIsModalOpen,
    setDraft,
    openAddModal,
    openEditModal,
    saveModal,
    deleteNode,
    expandAll: () =>
      setExpandedKeys(
        currentProjectFeatures.map(
          (feature) => feature.category_id ?? feature.id,
        ),
      ),
    collapseAll: () => setExpandedKeys([]),
  };
}

export type FeatureHierarchyEditor = ReturnType<
  typeof useFeatureHierarchyEditor
>;
