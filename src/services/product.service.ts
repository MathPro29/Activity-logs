import { apiClient } from "@/api";

export interface ProductOption {
  id: number;
  name: string;
}

interface ProductResponse {
  product_id?: number;
  productId?: number;
  id?: number;
  product_name?: string;
  productName?: string;
  name?: string;
}

interface Envelope<T> {
  data: T;
}

const normalizeProduct = (product: ProductResponse): ProductOption => ({
  id: product.product_id ?? product.productId ?? product.id ?? 0,
  name: product.product_name ?? product.productName ?? product.name ?? "ไม่ทราบชื่อ Product",
});

export const productService = {
  listOptions: async (): Promise<ProductOption[]> => {
    const response = await apiClient.get<Envelope<ProductResponse[]>>("/v1/products");
    return (response.data.data ?? []).map(normalizeProduct).filter((product) => product.id > 0);
  },
};
