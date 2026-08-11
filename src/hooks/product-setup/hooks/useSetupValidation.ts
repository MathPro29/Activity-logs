import { useMemo } from "react";
import type { FeatureNode, ProductSetupDraft, ProjectInfo } from "../../../types/productSetup.types";
import { productInformationSchema } from "@/schemas/product-setup/productSetup.schema";

export function useSetupValidation(
  stepIndex: number,
  draft: ProductSetupDraft,
  projects: ProjectInfo[],
  features: FeatureNode[],
  hasApiKey: boolean,
  hasTestLog: boolean
) {
  return useMemo(() => {
    // Step 0: Product Info Validation
    const productValidation = productInformationSchema.safeParse({
      product_name: draft.product_name.trim(),
      description: draft.description,
      owner_id: draft.owner_id,
      is_active: draft.is_active,
    });
    const isProductValid = productValidation.success;

    // Step 1: Projects Validation
    const hasProjects = projects.length > 0;
    const isProjectsValid = hasProjects;

    // Step 2: Features Validation
    const hasFeatures = features.length > 0;
    const isFeaturesValid = hasFeatures;

    // Step 3: Overall Structure Review Validation
    const errors: string[] = [];
    if (!productValidation.success) {
      for (const issue of productValidation.error.issues) {
        const field = "Product name";
        errors.push(`${field}: ${issue.message}. Go to Step 1 and correct this field.`);
      }
    }
    if (!hasProjects) errors.push("No project exists. Go to Step 2 and add at least one project.");
    if (!hasFeatures) errors.push("No feature exists. Go to Step 3 and add at least one feature.");

    const isStructureValid = errors.length === 0;

    // Determine if user can proceed from current step
    let canContinue = false;
    let disabledReason = "";

    switch (stepIndex) {
      case 0:
        canContinue = isProductValid;
        if (!canContinue) disabledReason = "Please fill in the required Product Name";
        break;
      case 1:
        canContinue = isProjectsValid;
        if (!hasProjects) disabledReason = "At least 1 Project is required";
        break;
      case 2:
        canContinue = isFeaturesValid;
        if (!hasFeatures) disabledReason = "At least 1 Feature is required";
        break;
      case 3:
        canContinue = isStructureValid;
        if (!isStructureValid) disabledReason = "Please resolve structure validation issues";
        break;
      case 4:
        canContinue = hasApiKey;
        if (!hasApiKey) disabledReason = "Please generate an Ingestion API Key";
        break;
      case 5:
        canContinue = hasTestLog;
        if (!hasTestLog) disabledReason = "Please send a successful Test Log to verify connection";
        break;
      case 6:
        canContinue = true;
        break;
      default:
        canContinue = false;
    }

    return {
      isProductValid,
      isProjectsValid,
      isFeaturesValid,
      isStructureValid,
      structureErrors: errors,
      canContinue,
      disabledReason,
    };
  }, [stepIndex, draft, projects, features, hasApiKey, hasTestLog]);
}

