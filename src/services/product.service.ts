import { apiClient } from "@/api";

export interface ProductEnvironmentOption {
  environment_id: number;
  environment_code: string;
  environment_name: string;
  is_active?: boolean;
}
export interface ProductProjectOption { product_id?: number; project_id: number; project_code: string; project_name: string; is_active: boolean; }
export interface ProductOption {
  id: number; name: string; product_code?: string; description?: string; setup_status?: string; is_active?: boolean;
  product_environments?: ProductEnvironmentOption[]; membership_id?: number; membership_role?: string; is_owner?: boolean;
}
interface ProductResponse {
  product_id?: number; productId?: number; id?: number; product_name?: string; productName?: string; name?: string;
  product_code?: string; productCode?: string; description?: string; setup_status?: string; setupStatus?: string;
  is_active?: boolean; isActive?: boolean; product_environments?: ProductEnvironmentOption[]; productEnvironments?: ProductEnvironmentOption[];
  membership_id?: number; membership_role?: string; is_owner?: boolean;
}
export interface ProductFeatureOption {
  category_id: number;
  product_id: number;
  project_id: number;
  parent_id?: number | null;
  category_type?: string;
  category_code: string;
  category_name: string;
  level: number;
  is_active: boolean;
}
export interface ProductAccessRole { role_id: number; role_code: string; role_name: string; access_level: string; member_count: number; is_active: boolean; }
export interface ProductAccessMember { membership_id: number; user_id: number; username?: string; full_name: string; email: string; role_id: number; role_code: string; role_name: string; access_level: string; expires_at?: string; is_active: boolean; }
export interface ProductAccessOverview { product_id: number; roles: ProductAccessRole[]; members: ProductAccessMember[]; updated_at: string; }
interface Envelope<T> { data: T }
const normalizeProduct = (product: ProductResponse): ProductOption => ({
  id: product.product_id ?? product.productId ?? product.id ?? 0,
  name: product.product_name ?? product.productName ?? product.name ?? "Unknown product",
  product_code: product.product_code ?? product.productCode ?? "", description: product.description,
  setup_status: product.setup_status ?? product.setupStatus, is_active: product.is_active ?? product.isActive,
  product_environments: product.product_environments ?? product.productEnvironments ?? [], membership_id: product.membership_id,
  membership_role: product.membership_role, is_owner: product.is_owner,
});
export const productService = {
  listOptions: async (): Promise<ProductOption[]> => { const response = await apiClient.get<Envelope<ProductResponse[]>>("/v1/products"); return (response.data.data ?? []).map(normalizeProduct).filter((product) => product.id > 0); },
  getAccessOverview: async (productId: number): Promise<ProductAccessOverview> => { const response = await apiClient.get<Envelope<ProductAccessOverview>>(`/v1/products/${productId}/access-overview`); return response.data.data; },
  createMembership: async (productId: number, input: { user_id: number; role_id: number }) => { const response = await apiClient.post<Envelope<unknown>>(`/v1/products/${productId}/memberships`, { ...input, product_id: productId }); return response.data.data; },
  updateMembership: async (productId: number, membershipId: number, input: { role_id?: number; is_active?: boolean }) => { const response = await apiClient.patch<Envelope<unknown>>(`/v1/products/${productId}/memberships/${membershipId}`, input); return response.data.data; },
  deleteMembership: async (productId: number, membershipId: number) => { await apiClient.delete(`/v1/products/${productId}/memberships/${membershipId}`); },
  listProjects: async (productId: number): Promise<ProductProjectOption[]> => { const response = await apiClient.get<Envelope<ProductProjectOption[]>>(`/v1/products/${productId}/projects`); return (response.data.data ?? []).filter((project) => project.project_id > 0 && project.is_active !== false); },
  listEnvironments: async (productId: number): Promise<ProductEnvironmentOption[]> => { const response = await apiClient.get<Envelope<ProductEnvironmentOption[]>>(`/v1/products/${productId}/environments`); return (response.data.data ?? []).filter((environment) => environment.environment_id > 0 && environment.is_active !== false); },
  listFeatures: async (productId: number, projectId?: number): Promise<ProductFeatureOption[]> => {
    if (projectId) {
      const response = await apiClient.get<Envelope<ProductFeatureOption[]>>(`/v1/products/${productId}/projects/${projectId}/features`);
      return (response.data.data ?? []).filter((feature) => feature.category_id > 0 && feature.is_active !== false);
    }
    const projects = await productService.listProjects(productId);
    const featureResults = await Promise.all(
      projects.map((p) =>
        apiClient
          .get<Envelope<ProductFeatureOption[]>>(`/v1/products/${productId}/projects/${p.project_id}/features`)
          .then((res) => res.data.data ?? [])
          .catch(() => [])
      )
    );
    return featureResults.flat().filter((feature) => feature.category_id > 0 && feature.is_active !== false);
  },
};