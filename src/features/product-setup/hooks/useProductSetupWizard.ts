import { useState } from "react";
import { message } from "antd";
import { useProductSetupStore } from "../store/productSetup.store";
import { productSetupService } from "../services/productSetup.service";
import { useSetupValidation } from "./useSetupValidation";
import { computeStepStatuses } from "../utils/setupProgress";
import { getSetupErrorMessage } from "../utils/setupError";
import type { ProjectInfo } from "../types/productSetup.types";

export interface GenerateSetupApiKeyValues {
  key_name: string;
  environment_code: string;
  expiration: string;
  description?: string;
}

export function useProductSetupWizard() {
  const store = useProductSetupStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isProductCreated, setIsProductCreated] = useState(
    Boolean(store.productId),
  );
  const validation = useSetupValidation(
    store.currentStepIndex,
    store.productDraft,
    store.projects,
    store.features,
    Boolean(store.generatedApiKey),
    store.testLogResult?.status === "received",
  );
  const stepStatuses = computeStepStatuses(
    store.currentStepIndex,
    isProductCreated,
    store.projects.length > 0,
    store.features.length > 0,
    validation.isStructureValid,
    Boolean(store.generatedApiKey),
    store.testLogResult?.status === "received",
    store.productDraft.setup_status === "ACTIVE",
  );

  const saveProduct = async () => {
    setIsSubmitting(true);
    try {
      if (!store.productId) {
        const created = await productSetupService.createProductSetup({
          product_name: store.productDraft.product_name,
          product_code: store.productDraft.product_code,
          description: store.productDraft.description,
          owner_id: store.productDraft.owner_id,
        });
        const createdId = created.product_id ?? created.id;
        if (!createdId) throw new Error("Product setup response is missing product_id");
        store.setProductId(createdId);
        setIsProductCreated(true);
        message.success("Product and default DEV/PROD environments created!");
      } else {
        await productSetupService.updateProduct(store.productId, {
          product_name: store.productDraft.product_name,
          product_code: store.productDraft.product_code,
          description: store.productDraft.description,
        });
      }
      store.nextStep();
    } catch (error) {
      message.error(
        getSetupErrorMessage(error, "Failed to save Product information"),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const saveProjects = async () => {
    if (!store.productId) return;
    setIsSubmitting(true);
    try {
      const existing = await productSetupService.getProjects(store.productId);
      const existingCodes = new Set(
        existing.map((project) => project.project_code),
      );
      for (const project of store.projects) {
        if (!project.project_id && !existingCodes.has(project.project_code)) {
          await productSetupService.createProject(store.productId, {
            project_name: project.project_name,
            project_code: project.project_code,
            description: project.description,
          });
        }
      }
      const updated = await productSetupService.getProjects(store.productId);
      store.setProjects(
        updated.map<ProjectInfo>((project) => ({
          project_id: project.project_id,
          project_name: project.project_name,
          project_code: project.project_code,
          description: project.description,
          is_active: project.is_active ?? true,
          display_order: project.display_order ?? 0,
        })),
      );
      store.nextStep();
    } catch (error) {
      message.error(getSetupErrorMessage(error, "Failed to save projects"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const saveFeatures = async () => {
    if (!store.productId) return;
    setIsSubmitting(true);
    try {
      for (const project of store.projects) {
        if (!project.project_id) continue;
        const projectFeatures = store.features.filter(
          (feature) =>
            String(feature.project_id) ===
            String(project.project_id ?? project.id),
        );
        const existing = await productSetupService.getFeatures(
          store.productId,
          project.project_id,
        );
        const featureIds = new Map(
          existing.map((feature) => [
            feature.category_code,
            feature.category_id,
          ]),
        );
        for (const feature of projectFeatures.filter(
          (item) => !item.parent_id,
        )) {
          if (!feature.category_id && !featureIds.has(feature.category_code)) {
            const created = await productSetupService.createFeature(
              store.productId,
              project.project_id,
              {
                category_name: feature.category_name,
                category_code: feature.category_code,
                description: feature.description,
                parent_id: null,
              },
            );
            featureIds.set(feature.category_code, created.category_id);
          }
        }
        for (const feature of projectFeatures.filter((item) => item.parent_id)) {
          if (feature.category_id || featureIds.has(feature.category_code)) {
            continue;
          }
          const parent = projectFeatures.find(
            (item) => (item.category_id ?? item.id) === feature.parent_id,
          );
          await productSetupService.createFeature(
            store.productId,
            project.project_id,
            {
              category_name: feature.category_name,
              category_code: feature.category_code,
              description: feature.description,
              parent_id: parent
                ? (featureIds.get(parent.category_code) ?? null)
                : null,
            },
          );
        }
      }
      const refreshedFeatures = (
        await Promise.all(
          store.projects
            .filter(
              (project): project is ProjectInfo & { project_id: number } =>
                Boolean(project.project_id),
            )
            .map((project) =>
              productSetupService.getFeatures(
                store.productId!,
                project.project_id,
              ),
            ),
        )
      ).flat();
      store.setFeatures(
        refreshedFeatures.map((feature) => ({
          ...feature,
          id: String(feature.category_id),
          parent_id: feature.parent_id ?? null,
        })),
      );
      store.nextStep();
    } catch (error) {
      message.error(getSetupErrorMessage(error, "Failed to save features"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const validateStructure = async () => {
    if (!store.productId) return;
    setIsSubmitting(true);
    try {
      const result = await productSetupService.validateStructure(
        store.productId,
      );
      if (result.valid) {
        store.nextStep();
      } else {
        message.error(
          "Please resolve structure validation issues before continuing",
        );
      }
    } catch (error) {
      message.error(getSetupErrorMessage(error, "Validation failed"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const generateApiKey = async (values: GenerateSetupApiKeyValues) => {
    if (!store.productId) return;
    setIsSubmitting(true);
    try {
      store.setGeneratedApiKey(
        await productSetupService.createApiKey(store.productId, values),
      );
    } catch (error) {
      message.error(getSetupErrorMessage(error, "Failed to generate API key"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const continueSetup = () => {
    const handlers = [
      saveProduct,
      saveProjects,
      saveFeatures,
      validateStructure,
      async () => store.nextStep(),
      async () => store.nextStep(),
    ];
    void handlers[store.currentStepIndex]?.();
  };
  const saveDraft = () => {
    if (!store.productId) {
      message.info("Fill Step 1 Product details to save your draft");
      return;
    }
    message.success("Progress saved as Draft");
  };
  const completeSetup = async () => {
    if (!store.productId) return;
    await productSetupService.completeSetup(store.productId);
    store.updateProductDraft({ setup_status: "ACTIVE" });
  };

  return {
    store,
    validation,
    stepStatuses,
    isSubmitting,
    isProductCreated,
    generateApiKey,
    continueSetup,
    saveDraft,
    completeSetup,
  };
}

export type ProductSetupWizardController = ReturnType<
  typeof useProductSetupWizard
>;
