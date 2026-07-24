import { Button } from "antd";
import { ArrowLeftOutlined } from "@ant-design/icons";
import { PageTransition } from "@/components";
import { GeneratedSecretDialog } from "@/components/features/logs-connections/GeneratedSecretDialog";
import { ProductDetailsDrawer } from "@/components/features/product-management/ProductDetailsDrawer";
import { ProductManagementHeader } from "@/components/features/product-management/ProductManagementHeader";
import { ProductManagementSummary } from "@/components/features/product-management/ProductManagementSummary";
import { ProductManagementTable } from "@/components/features/product-management/ProductManagementTable";
import { ProductSetupWizard } from "@/features/product-setup/ProductSetupWizard";
import { useProductManagement } from "@/features/product-management/hooks/useProductManagement";
import "@/styles/pages/product-management.css";

const demoProduct = {
  id: 0,
  name: "Savety App Demo",
  product_code: "SAVETY_APP_DEMO",
  description: "Demo preview using the connected product hierarchy log samples.",
  setup_status: "ACTIVE",
  is_active: true,
  membership_role: "Demo",
  is_owner: false,
  product_environments: [
    { environment_id: 0, environment_code: "DEV", environment_name: "Development", is_active: true },
  ],
};
export function ProductCreatePage() {
  const management = useProductManagement();
  const displayProducts = management.products.length > 0 ? management.products : [demoProduct];

  if (management.setupOpen) {
    return (
      <PageTransition>
        <div className="product-setup-shell">
          <Button icon={<ArrowLeftOutlined />} onClick={management.closeSetup}>
            Back to main
          </Button>
          <ProductSetupWizard />
        </div>
      </PageTransition>
    );
  }

  const canManageSelected = Boolean(
    management.selected &&
    (management.selected.is_owner || management.isPlatformAdmin),
  );

  return (
    <PageTransition>
      <main className="product-management-page">
        <ProductManagementHeader
          roleLabel={management.roleLabel}
          canCreate={management.canCreateProduct}
          onCreate={management.startCreate}
        />
        <ProductManagementSummary products={management.query.data ?? []} />
        <ProductManagementTable
          products={displayProducts}
          search={management.search}
          isLoading={management.query.isLoading}
          isFetching={management.query.isFetching}
          isError={management.query.isError}
          isPlatformAdmin={management.isPlatformAdmin}
          onSearchChange={management.setSearch}
          onRefresh={() => void management.query.refetch()}
          onOpen={management.openProduct}
        />
        <ProductDetailsDrawer
          open={management.productDrawerOpen}
          product={management.selected}
          canManage={canManageSelected}
          onClose={management.closeProduct}
          onAfterOpenChange={management.afterProductDrawerChange}
          onContinueSetup={management.continueSetup}
          onGenerated={management.handleGenerated}
        />
        <GeneratedSecretDialog
          value={management.visibleSecret?.value ?? null}
          product={management.visibleSecret?.product}
          environment={management.visibleSecret?.environment}
          onClose={management.closeSecret}
        />
      </main>
    </PageTransition>
  );
}
