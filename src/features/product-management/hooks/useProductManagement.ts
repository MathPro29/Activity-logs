import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSetupPermissions } from "@/features/product-setup/hooks/useSetupPermissions";
import { useProductSetupStore } from "@/features/product-setup/store/productSetup.store";
import { productService, type ProductOption } from "@/services/product.service";
import { useAuthStore } from "@/store";
import type { GeneratedApiKey, ProductEnvironment } from "@/features/logs-connections/types/apiKey.types";
import type { GeneratedSecretState } from "../types/productManagement.types";
import {
  formatPlatformRoles,
  toProductSetupDraft,
} from "../utils/productManagement";

export function useProductManagement() {
  const [setupOpen, setSetupOpen] = useState(false);
  const [selected, setSelected] = useState<ProductOption>();
  const [productDrawerOpen, setProductDrawerOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [pendingSecret, setPendingSecret] = useState<GeneratedSecretState>();
  const [visibleSecret, setVisibleSecret] = useState<GeneratedSecretState>();
  const { canCreateProduct, isPlatformAdmin } = useSetupPermissions();
  const roles = useAuthStore((state) => state.roles);
  const setupStore = useProductSetupStore();
  const query = useQuery({
    queryKey: ["products", "management"],
    queryFn: productService.listOptions,
    staleTime: 15_000,
  });
  const products = useMemo(
    () =>
      (query.data ?? []).filter((product) =>
        `${product.name} ${product.product_code}`
          .toLowerCase()
          .includes(search.toLowerCase()),
      ),
    [query.data, search],
  );

  const openProduct = (product: ProductOption) => {
    setSelected(product);
    setProductDrawerOpen(true);
  };
  const startCreate = () => {
    setupStore.resetSetup();
    setSetupOpen(true);
  };
  const continueSetup = (product: ProductOption) => {
    setupStore.resetSetup();
    setupStore.setProductId(product.id);
    setupStore.updateProductDraft(toProductSetupDraft(product));
    setSelected(undefined);
    setProductDrawerOpen(false);
    setSetupOpen(true);
  };
  const closeSetup = () => {
    setSetupOpen(false);
    void query.refetch();
  };
  const closeProduct = () => setProductDrawerOpen(false);
  const afterProductDrawerChange = (open: boolean) => {
    if (open) return;
    setSelected(undefined);
    if (pendingSecret) {
      setVisibleSecret(pendingSecret);
      setPendingSecret(undefined);
    }
  };
  const handleGenerated = (
    value: GeneratedApiKey,
    environment?: ProductEnvironment,
  ) => {
    if (!selected) return;
    setPendingSecret({ value, product: selected, environment });
    closeProduct();
  };

  return {
    setupOpen,
    selected,
    productDrawerOpen,
    search,
    visibleSecret,
    products,
    query,
    roleLabel: formatPlatformRoles(roles),
    canCreateProduct,
    isPlatformAdmin,
    setSearch,
    openProduct,
    startCreate,
    continueSetup,
    closeSetup,
    closeProduct,
    afterProductDrawerChange,
    handleGenerated,
    closeSecret: () => setVisibleSecret(undefined),
  };
}
