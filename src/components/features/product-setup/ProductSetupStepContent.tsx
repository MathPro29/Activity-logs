import type { ProductSetupWizardController } from "@/features/product-setup/hooks/useProductSetupWizard";
import { ApiKeyStep } from "./ApiKeyStep";
import { ConnectionGuideStep } from "./ConnectionGuideStep";
import { FeatureHierarchyStep } from "./FeatureHierarchyStep";
import { ProductInformationStep } from "./ProductInformationStep";
import { ProductReviewStep } from "./ProductReviewStep";
import { ProjectBuilderStep } from "./ProjectBuilderStep";
import { SetupCompleteStep } from "./SetupCompleteStep";

export function ProductSetupStepContent({
  wizard,
  navigation,
}: {
  wizard: ProductSetupWizardController;
  navigation?: React.ReactNode;
}) {
  const { store } = wizard;

  switch (store.currentStepIndex) {
    case 0:
      return (
        <ProductInformationStep
          initialValues={{
            product_name: store.productDraft.product_name,
            product_code: store.productDraft.product_code,
            description: store.productDraft.description,
            owner_id: store.productDraft.owner_id,
            is_active: store.productDraft.is_active,
          }}
          onChange={store.updateProductDraft}
          isCreated={wizard.isProductCreated}
          navigation={navigation}
        />
      );
    case 1:
      return (
        <ProjectBuilderStep
          productName={store.productDraft.product_name}
          productCode={store.productDraft.product_code}
          projects={store.projects}
          onChange={store.setProjects}
        />
      );
    case 2:
      return (
        <FeatureHierarchyStep
          projects={store.projects}
          features={store.features}
          onChange={store.setFeatures}
        />
      );
    case 3:
      return (
        <ProductReviewStep
          draft={store.productDraft}
          projects={store.projects}
          features={store.features}
          validation={{
            valid: wizard.validation.isStructureValid,
            errors: wizard.validation.structureErrors,
          }}
          onJumpToStep={store.setStepIndex}
        />
      );
    case 4:
      return (
        <ApiKeyStep
          productName={store.productDraft.product_name}
          productCode={store.productDraft.product_code}
          generatedKey={store.generatedApiKey}
          onGenerate={wizard.generateApiKey}
          isGenerating={wizard.isSubmitting}
        />
      );
    case 5:
      return (
        <ConnectionGuideStep
          productCode={store.productDraft.product_code}
          environmentCode={store.generatedApiKey?.environment_code || "DEV"}
          projects={store.projects}
          features={store.features}
          apiKey={store.generatedApiKey}
          testLogResult={store.testLogResult}
          onTestResult={store.setTestLogResult}
        />
      );
    case 6:
      return (
        <SetupCompleteStep
          draft={store.productDraft}
          projects={store.projects}
          features={store.features}
          onComplete={wizard.completeSetup}
        />
      );
    default:
      return null;
  }
}
