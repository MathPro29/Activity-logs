import type {
  GeneratedApiKey,
  ProductEnvironment,
} from "@/features/logs-connections/types/apiKey.types";
import type { ProductOption } from "@/services/product.service";

export interface GeneratedSecretState {
  value: GeneratedApiKey;
  product: ProductOption;
  environment?: ProductEnvironment;
}
