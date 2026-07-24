import apiClient from "@/api/client";
import type { LiveTailProduct } from "../types/liveTail.types";
import { normalizeLiveTailProduct } from "../utils/liveTailNormalizer";

interface ProductListEnvelope {
  data?: unknown[];
}

export const liveTailService = {
  async listProducts(): Promise<LiveTailProduct[]> {
    const response = await apiClient.get<ProductListEnvelope>("/v1/products");
    return (response.data.data ?? []).map(normalizeLiveTailProduct);
  },
};
