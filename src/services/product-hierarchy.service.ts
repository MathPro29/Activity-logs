import { apiClient } from "@/api";
import type { HierarchyNode, ProductDraft } from "@/features/product-create/types";

interface Envelope<T> { data: T }
interface ProductResponse { product_id: number; product_name: string; product_code: string; is_active: boolean }
interface ProjectResponse { project_id: number; project_name: string; project_code: string }
interface FeatureResponse { category_id: number; category_name: string; category_code: string }

export const productHierarchyService = {
  create: async (draft: ProductDraft, nodes: HierarchyNode[]) => {
    const ownerId = draft.owner ? parseInt(draft.owner, 10) : undefined;
    const productResponse = await apiClient.post<Envelope<ProductResponse>>("/v1/products", {
      product_name: draft.name,
      product_code: draft.code,
      owner_id: Number.isNaN(ownerId) ? undefined : ownerId,
    });
    const product = productResponse.data.data;
    if (!draft.active) await apiClient.patch(`/v1/products/${product.product_id}`, { is_active: false });
    const idMap = new Map<string, number>();
    for (const project of nodes.filter((node) => node.kind === "project")) {
      const response = await apiClient.post<Envelope<ProjectResponse>>(`/v1/products/${product.product_id}/projects`, { project_name: project.name, project_code: project.code });
      idMap.set(project.id, response.data.data.project_id);
      const pending = nodes.filter((node) => node.kind === "feature" && node.parentId === project.id);
      const createChildren = async (children: HierarchyNode[], parentId?: number): Promise<void> => {
        for (const child of children) {
          const featureResponse = await apiClient.post<Envelope<FeatureResponse>>(`/v1/products/${product.product_id}/projects/${response.data.data.project_id}/features`, { category_name: child.name, category_code: child.code, category_type: child.depth === 1 ? "FEATURE" : "SUB_FEATURE", parent_id: parentId });
          idMap.set(child.id, featureResponse.data.data.category_id);
          await createChildren(nodes.filter((node) => node.parentId === child.id), featureResponse.data.data.category_id);
        }
      };
      await createChildren(pending);
    }
    return product;
  },
};
