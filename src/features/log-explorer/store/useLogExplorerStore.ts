import { create } from "zustand";

export type BuiltInLogColumn = "timestamp" | "level" | "product" | "endpoint" | "message" | "duration";
export type FavoriteLogColumn = `favorite:${number}`;
export type LogColumn = BuiltInLogColumn | FavoriteLogColumn;

export const isFavoriteLogColumn = (column: LogColumn): column is FavoriteLogColumn => column.startsWith("favorite:");
export const favoriteLogColumnKey = (fieldDefinitionId: number): FavoriteLogColumn => `favorite:${fieldDefinitionId}`;
export const favoriteFieldDefinitionId = (column: FavoriteLogColumn) => Number(column.slice("favorite:".length));

interface LogExplorerState {
  selectedId: string | null; selectedIds: string[]; filtersOpen: boolean; inspectorOpen: boolean;
  inspectorFullscreen: boolean; inspectorWidth: number; columns: LogColumn[];
  select: (id: string | null) => void; toggleSelected: (id: string) => void; clearSelected: () => void;
  setFiltersOpen: (open: boolean) => void; setInspectorOpen: (open: boolean) => void;
  setInspectorFullscreen: (open: boolean) => void; setInspectorWidth: (width: number) => void;
  setColumns: (columns: LogColumn[]) => void;
}

export const useLogExplorerStore = create<LogExplorerState>((set) => ({
  selectedId: null, selectedIds: [], filtersOpen: true, inspectorOpen: false, inspectorFullscreen: false, inspectorWidth: 440,
  columns: ["timestamp", "level", "product", "endpoint", "message", "duration"],
  select: (selectedId) => set({ selectedId }),
  toggleSelected: (id) => set((state) => ({ selectedIds: state.selectedIds.includes(id) ? state.selectedIds.filter((item) => item !== id) : [...state.selectedIds, id] })),
  clearSelected: () => set({ selectedIds: [] }), setFiltersOpen: (filtersOpen) => set({ filtersOpen }),
  setInspectorOpen: (inspectorOpen) => set({ inspectorOpen }), setInspectorFullscreen: (inspectorFullscreen) => set({ inspectorFullscreen }),
  setInspectorWidth: (inspectorWidth) => set({ inspectorWidth }), setColumns: (columns) => set({ columns }),
}));
