import { ProductSetupStepContent } from "@/components/features/product-setup/ProductSetupStepContent";
import { SetupNavigation } from "@/components/features/product-setup/SetupNavigation";
import { SetupStepper } from "@/components/features/product-setup/SetupStepper";
import { useProductSetupWizard } from "../../../hooks/product-setup/hooks/useProductSetupWizard";

export function ProductSetupWizard() {
  const wizard = useProductSetupWizard();
  const { store } = wizard;

  const navNode = (
    <SetupNavigation
      currentStepIndex={store.currentStepIndex}
      canContinue={
        wizard.validation.canContinue && wizard.hasUnsavedChangesForCurrentStep
      }
      disabledReason={
        wizard.validation.disabledReason || wizard.saveDisabledReason
      }
      isSubmitting={wizard.isSubmitting}
      onBack={store.prevStep}
      onSaveDraft={wizard.saveDraft}
      onContinue={wizard.continueSetup}
      continueText={
        store.editingExistingProduct && store.currentStepIndex === 2
          ? "Save hierarchy"
          : store.currentStepIndex === 3
            ? "Continue to API Key"
            : "Continue"
      }
    />
  );

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col justify-between">
      <div>
        <header className="mx-auto flex w-full max-w-7xl items-start justify-between gap-4 px-6 pb-2 pt-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400">
              Product setup
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-900">
              Set up your product
            </h1>
            <p className="mt-1 text-sm text-zinc-500">
              Create the structure, generate an ingestion key, and verify your
              first log.
            </p>
          </div>
          <span className="hidden rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-500 sm:block">
            Step {store.currentStepIndex + 1} of 7
          </span>
        </header>{" "}
        <SetupStepper
          currentStepIndex={store.currentStepIndex}
          stepStatuses={wizard.stepStatuses}
          onSelectStep={store.setStepIndex}
        />
        <main className="px-6 py-8">
          <ProductSetupStepContent wizard={wizard} navigation={navNode} />
        </main>
      </div>
      {store.currentStepIndex !== 0 && navNode}
    </div>
  );
}
