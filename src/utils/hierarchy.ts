import type { HierarchyNode } from "@/types/types";

export const makeId = () => crypto.randomUUID();

export const toCode = (value: string) =>
  value.trim().toUpperCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, "_").replace(/^_+|_+$/g, "").slice(0, 50);

export function descendants(nodes: HierarchyNode[], id: string): string[] {
  const direct = nodes.filter((node) => node.parentId === id).map((node) => node.id);
  return [...direct, ...direct.flatMap((childId) => descendants(nodes, childId))];
}

export function visibleNodes(nodes: HierarchyNode[], expandedIds: string[], query = "") {
  const expanded = new Set(expandedIds);
  const search = query.trim().toLowerCase();
  const matches = new Set<string>();
  if (search) {
    for (const node of nodes) {
      if (`${node.name} ${node.code}`.toLowerCase().includes(search)) {
        matches.add(node.id);
        let parentId = node.parentId;
        while (parentId) {
          matches.add(parentId);
          parentId = nodes.find((item) => item.id === parentId)?.parentId ?? null;
        }
      }
    }
  }
  return nodes.filter((node) => {
    if (search && !matches.has(node.id)) return false;
    let parentId = node.parentId;
    while (parentId) {
      if (!search && !expanded.has(parentId)) return false;
      parentId = nodes.find((item) => item.id === parentId)?.parentId ?? null;
    }
    return true;
  });
}

export function duplicateCodes(nodes: HierarchyNode[], candidate: HierarchyNode) {
  return nodes.some((node) => node.id !== candidate.id && node.parentId === candidate.parentId && node.code === candidate.code);
}

export function treeStats(nodes: HierarchyNode[]) {
  const projects = nodes.filter((node) => node.kind === "project").length;
  const features = nodes.filter((node) => node.kind === "feature" && node.depth === 1).length;
  const subFeatures = nodes.filter((node) => node.kind === "feature" && node.depth > 1).length;
  return { projects, features, subFeatures, total: nodes.length };
}

export function exportHierarchy(nodes: HierarchyNode[]) {
  const build = (parentId: string | null): unknown[] => nodes.filter((node) => node.parentId === parentId).map((node) => ({ name: node.name, code: node.code, type: node.kind, children: build(node.id) }));
  return build(null);
}

export function importHierarchy(value: unknown): HierarchyNode[] {
  if (!Array.isArray(value)) throw new Error("JSON must contain an array of projects");
  const result: HierarchyNode[] = [];
  const visit = (items: unknown[], parentId: string | null, depth: number) => {
    for (const raw of items) {
      if (!raw || typeof raw !== "object") throw new Error("Every node must be an object");
      const item = raw as Record<string, unknown>;
      if (typeof item.name !== "string" || !item.name.trim()) throw new Error("Every node needs a name");
      const id = makeId();
      const kind: HierarchyNode["kind"] = depth === 0 ? "project" : "feature";
      result.push({ id, parentId, kind, depth, name: item.name.trim(), code: toCode(typeof item.code === "string" ? item.code : item.name) });
      if (Array.isArray(item.children)) visit(item.children, id, depth + 1);
    }
  };
  visit(value, null, 0);
  return result;
}
