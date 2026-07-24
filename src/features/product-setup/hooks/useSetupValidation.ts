import { useMemo } from "react";
import type { FeatureNode, ProductSetupDraft, ProjectInfo } from "../types/productSetup.types";
import { validateFeatureCodeUniqueness, validateProjectCodeUniqueness } from "../utils/hierarchyValidator";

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
    const isProductValid = Boolean(draft.product_name.trim() && draft.product_code.trim());

    // Step 1: Projects Validation
    const hasProjects = projects.length > 0;
    const projectCodesVal = validateProjectCodeUniqueness(projects);
    const isProjectsValid = hasProjects && projectCodesVal.valid;

    // Step 2: Features Validation
    const hasFeatures = features.length > 0;
    const featureCodesVal = validateFeatureCodeUniqueness(features);
    const isFeaturesValid = hasFeatures && featureCodesVal.valid;

    // Step 3: Overall Structure Review Validation
    const errors: string[] = [];
    if (!isProductValid) errors.push("Product name and code must be completed");
    if (!hasProjects) errors.push("At least 1 Project must be created");
    if (!projectCodesVal.valid) errors.push(`Duplicate project codes: ${projectCodesVal.duplicates.join(", ")}`);
    if (!hasFeatures) errors.push("At least 1 Feature must be created");
    if (!featureCodesVal.valid) errors.push(`Duplicate feature codes: ${featureCodesVal.duplicates.join(", ")}`);

    const isStructureValid = errors.length === 0;

    // Determine if user can proceed from current step
    let canContinue = false;
    let disabledReason = "";

    switch (stepIndex) {
      case 0:
        canContinue = isProductValid;
        if (!canContinue) disabledReason = "Please fill in required Product Name and Code";
        break;
      case 1:
        canContinue = isProjectsValid;
        if (!hasProjects) disabledReason = "At least 1 Project is required";
        else if (!projectCodesVal.valid) disabledReason = "Duplicate project codes detected";
        break;
      case 2:
        canContinue = isFeaturesValid;
        if (!hasFeatures) disabledReason = "At least 1 Feature is required";
        else if (!featureCodesVal.valid) disabledReason = "Duplicate feature codes detected";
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
