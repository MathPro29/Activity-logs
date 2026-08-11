import { create } from "zustand";
import type { HierarchyNode, HierarchySnapshot } from "@/types/types";
import { descendants, makeId, toCode } from "../utils/hierarchy";

interface HierarchyState extends HierarchySnapshot {
  past: HierarchySnapshot[]; future: HierarchySnapshot[]; editingId: string | null;
  add: (parentId: string | null) => string; rename: (id: string, name: string, code: string) => void;
  remove: (id: string) => void; duplicate: (id: string) => void; move: (id: string, direction: -1 | 1) => void;
  reparent: (id: string, parentId: string | null, beforeId?: string) => void; toggle: (id: string) => void;
  expandAll: () => void; collapseAll: () => void; setEditing: (id: string | null) => void;
  replace: (nodes: HierarchyNode[]) => void; undo: () => void; redo: () => void; reset: () => void;
}
const initial: HierarchySnapshot = { nodes: [], expandedIds: [] };
const snapshot = (state: HierarchyState): HierarchySnapshot => ({ nodes: state.nodes, expandedIds: state.expandedIds });
const commit = (state: HierarchyState, next: Partial<HierarchySnapshot>) => ({ ...next, past: [...state.past.slice(-49), snapshot(state)], future: [] });

export const useHierarchyStore = create<HierarchyState>((set) => ({
  ...initial, past: [], future: [], editingId: null,
  add: (parentId) => { const id = makeId(); set((state) => { const parent = state.nodes.find((node) => node.id === parentId); const kind = parentId === null ? "project" : "feature"; const node: HierarchyNode = { id, parentId, kind, depth: parent ? parent.depth + 1 : 0, name: "", code: "" }; return { ...commit(state, { nodes: [...state.nodes, node], expandedIds: parentId ? [...new Set([...state.expandedIds, parentId])] : state.expandedIds }), editingId: id }; }); return id; },
  rename: (id, name, code) => set((state) => ({ ...commit(state, { nodes: state.nodes.map((node) => node.id === id ? { ...node, name: name.trim(), code: toCode(code || name) } : node) }), editingId: null })),
  remove: (id) => set((state) => { const ids = new Set([id, ...descendants(state.nodes, id)]); return { ...commit(state, { nodes: state.nodes.filter((node) => !ids.has(node.id)), expandedIds: state.expandedIds.filter((item) => !ids.has(item)) }), editingId: null }; }),
  duplicate: (id) => set((state) => { const sourceIds = [id, ...descendants(state.nodes, id)]; const mapping = new Map(sourceIds.map((sourceId) => [sourceId, makeId()])); const copies = sourceIds.map((sourceId) => { const node = state.nodes.find((item) => item.id === sourceId)!; return { ...node, id: mapping.get(sourceId)!, parentId: sourceId === id ? node.parentId : mapping.get(node.parentId!)!, name: sourceId === id ? `${node.name} Copy` : node.name, code: `${node.code}_COPY` }; }); return commit(state, { nodes: [...state.nodes, ...copies] }); }),
  move: (id, direction) => set((state) => { const node = state.nodes.find((item) => item.id === id); if (!node) return state; const siblings = state.nodes.filter((item) => item.parentId === node.parentId); const index = siblings.findIndex((item) => item.id === id); const target = siblings[index + direction]; if (!target) return state; const nodes = [...state.nodes]; const a = nodes.findIndex((item) => item.id === id); const b = nodes.findIndex((item) => item.id === target.id); [nodes[a], nodes[b]] = [nodes[b], nodes[a]]; return commit(state, { nodes }); }),
  reparent: (id, parentId, beforeId) => set((state) => { if (id === parentId || descendants(state.nodes, id).includes(parentId ?? "")) return state; const moving = state.nodes.find((node) => node.id === id); const parent = state.nodes.find((node) => node.id === parentId); if (!moving || moving.kind === "project" && parentId !== null || parent?.kind === "feature" && moving.kind === "project") return state; const delta = (parent ? parent.depth + 1 : 0) - moving.depth; const family = new Set([id, ...descendants(state.nodes, id)]); const moved = state.nodes.filter((node) => family.has(node.id)).map((node) => node.id === id ? { ...node, parentId, depth: node.depth + delta } : { ...node, depth: node.depth + delta }); const rest = state.nodes.filter((node) => !family.has(node.id)); const index = beforeId ? rest.findIndex((node) => node.id === beforeId) : rest.length; rest.splice(index < 0 ? rest.length : index, 0, ...moved); return commit(state, { nodes: rest }); }),
  toggle: (id) => set((state) => ({ expandedIds: state.expandedIds.includes(id) ? state.expandedIds.filter((item) => item !== id) : [...state.expandedIds, id] })),
  expandAll: () => set((state) => ({ expandedIds: state.nodes.map((node) => node.id) })), collapseAll: () => set({ expandedIds: [] }), setEditing: (editingId) => set({ editingId }),
  replace: (nodes) => set((state) => ({ ...commit(state, { nodes, expandedIds: nodes.map((node) => node.id) }), editingId: null })),
  undo: () => set((state) => { const previous = state.past.at(-1); if (!previous) return state; return { ...previous, past: state.past.slice(0, -1), future: [snapshot(state), ...state.future], editingId: null }; }),
  redo: () => set((state) => { const next = state.future[0]; if (!next) return state; return { ...next, past: [...state.past, snapshot(state)], future: state.future.slice(1), editingId: null }; }),
  reset: () => set({ ...initial, past: [], future: [], editingId: null }),
}));
