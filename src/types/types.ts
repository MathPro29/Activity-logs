export type HierarchyNodeKind = "project" | "feature";

export interface HierarchyNode {
  id: string;
  parentId: string | null;
  kind: HierarchyNodeKind;
  name: string;
  code: string;
  depth: number;
}

export interface ProductDraft {
  name: string;
  code: string;
  description: string;
  owner: string;
  active: boolean;
}

export interface HierarchySnapshot {
  nodes: HierarchyNode[];
  expandedIds: string[];
}
