import { useCallback, useEffect, useMemo, useState } from "react";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import { logSearchService } from "@/services/log-search.service";
import type { SearchModel, SearchRule } from "@/services/log-search.service";
import { productService } from "@/services/product.service";
import { getRecordId } from "../log-utils";
import { useLogExplorerStore } from "../store/useLogExplorerStore";
import { useLogExplorerFavorites } from "./useLogExplorerFavorites";
import { demoEnvironments, demoFeatures, demoLogs, demoProducts, demoProjects } from "../demoLogs";

function comparableRules(values: SearchRule[]): string {
  return JSON.stringify(
    values.map(({ field, type, operator, value, enabled }) => ({
      field,
      type,
      operator,
      value,
      enabled,
    })),
  );
}

export function useLogExplorerController() {
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [productId, setProductId] = useState<number>();
  const [projectId, setProjectId] = useState<number>();
  const [environmentId, setEnvironmentId] = useState<number>();
  const [categoryId, setCategoryIdState] = useState<number>();
  const [subFeatureId, setSubFeatureIdState] = useState<number>();
  const [timeRange, setTimeRange] = useState("24h");
  const [rules, setRules] = useState<SearchRule[]>([]);
  const [appliedProjectId, setAppliedProjectId] = useState<number>();
  const [appliedEnvironmentId, setAppliedEnvironmentId] = useState<number>();
  const [appliedCategoryId, setAppliedCategoryId] = useState<number>();
  const [appliedSubFeatureId, setAppliedSubFeatureId] = useState<number>();
  const [appliedTimeRange, setAppliedTimeRange] = useState("24h");
  const [appliedRules, setAppliedRules] = useState<SearchRule[]>([]);
  const [searchRevision, setSearchRevision] = useState(0);
  const [autoRefreshInterval, setAutoRefreshInterval] = useState(5000);
  const explorer = useLogExplorerStore();
  const { select, selectedId, setFiltersOpen } = explorer;
  const productsQuery = useQuery({
    queryKey: ["products", "options"],
    queryFn: productService.listOptions,
  });
  const products = useMemo(() => [...demoProducts, ...(productsQuery.data ?? []).filter((product) => product.id !== demoProducts[0].id)], [productsQuery.data]);
  const routeProductId = useMemo(() => {
    const value =
      searchParams.get("product") ??
      searchParams.get("product_id") ??
      searchParams.get("productId");
    if (!value) return undefined;
    return products.find(
      (product) =>
        String(product.id) === value ||
        product.product_code?.toLowerCase() === value.toLowerCase() ||
        product.name.toLowerCase() === value.toLowerCase(),
    )?.id;
  }, [products, searchParams]);
  const selectedProductId = productId ?? routeProductId ?? (productsQuery.data?.length ? productsQuery.data[0].id : products[0]?.id);
  const { favoriteFields, reorderFavoriteFields } = useLogExplorerFavorites(
    selectedProductId,
    explorer.columns,
    explorer.setColumns,
  );
  const projectsQuery = useQuery({
    queryKey: ["products", selectedProductId, "projects"],
    queryFn: () => productService.listProjects(selectedProductId!),
    enabled: Boolean(selectedProductId),
    staleTime: 30_000,
  });
  const environmentsQuery = useQuery({
    queryKey: ["products", selectedProductId, "environments"],
    queryFn: () => productService.listEnvironments(selectedProductId!),
    enabled: Boolean(selectedProductId),
    staleTime: 30_000,
  });
  const featuresQuery = useQuery({
    queryKey: ["products", selectedProductId, "features", projectId],
    queryFn: () => productService.listFeatures(selectedProductId!, projectId),
    enabled: Boolean(selectedProductId),
    staleTime: 30_000,
  });
  const projects = useMemo(() => projectsQuery.data?.length ? projectsQuery.data : demoProjects, [projectsQuery.data]);
  const environments = useMemo(() => environmentsQuery.data?.length ? environmentsQuery.data : demoEnvironments, [environmentsQuery.data]);
  const features = useMemo(() => featuresQuery.data?.length ? featuresQuery.data : demoFeatures.filter((feature) => !projectId || feature.project_id === projectId), [featuresQuery.data, projectId]);

  const categories = useMemo(() => {
    return features.filter((f) => !f.parent_id || f.level === 1);
  }, [features]);

  const subFeatures = useMemo(() => {
    if (categoryId) {
      return features.filter((f) => f.parent_id === categoryId);
    }
    return features.filter((f) => f.parent_id != null && f.level > 1);
  }, [features, categoryId]);

  const setCategoryId = useCallback((val?: number) => {
    setCategoryIdState(val);
    if (val && subFeatureId) {
      const match = features.find((f) => f.category_id === subFeatureId);
      if (match && match.parent_id !== val) {
        setSubFeatureIdState(undefined);
      }
    }
  }, [subFeatureId, features]);

  const setSubFeatureId = useCallback((val?: number) => {
    setSubFeatureIdState(val);
    if (val) {
      const match = features.find((f) => f.category_id === val);
      if (match && match.parent_id) {
        setCategoryIdState(match.parent_id);
      }
    }
  }, [features]);

  const effectiveRules = useMemo(() => {
    const rest = appliedRules.filter((rule) => rule.id !== "natural-search");
    return submittedQuery
      ? [
          ...rest,
          {
            id: "natural-search",
            field: "payload.message",
            label: "Search",
            type: "text" as const,
            operator: "contains" as const,
            value: submittedQuery,
            enabled: true,
          },
        ]
      : rest;
  }, [appliedRules, submittedQuery]);
  const model = useMemo<SearchModel>(
    () => ({
      version: 1,
      scope: {
        product_id: selectedProductId ?? 0,
        project_id: appliedProjectId,
        environment_id: appliedEnvironmentId,
        category_id: appliedSubFeatureId ?? appliedCategoryId,
      },
      time_range: {
        field: "@timestamp",
        type: "relative",
        value: appliedTimeRange,
      },
      root: {
        type: "group",
        operator: "AND",
        children: effectiveRules.map(
          ({ field, type, operator, value, enabled }) => ({
            type: "condition",
            field,
            data_type: type,
            operator,
            value,
            enabled,
          }),
        ),
      },
      page_size: 100,
    }),
    [
      appliedCategoryId,
      appliedEnvironmentId,
      appliedProjectId,
      appliedSubFeatureId,
      appliedTimeRange,
      effectiveRules,
      selectedProductId,
    ],
  );
  const logsQuery = useInfiniteQuery({
    queryKey: [
      "logs",
      "explorer",
      selectedProductId,
      appliedProjectId,
      appliedEnvironmentId,
      appliedCategoryId,
      appliedSubFeatureId,
      appliedTimeRange,
      effectiveRules,
      searchRevision,
    ],
    queryFn: ({ pageParam }) => logSearchService.execute(model, pageParam, 100),
    initialPageParam: 1,
    getNextPageParam: (last, pages) =>
      pages.flatMap((page) => page.records).length < last.total
        ? pages.length + 1
        : undefined,
    enabled: selectedProductId !== undefined && selectedProductId !== -1,
    staleTime: autoRefreshInterval > 0 ? 0 : 30_000,
    refetchInterval: autoRefreshInterval > 0 ? autoRefreshInterval : false,
  });
  const records = useMemo(() => {
    const apiRecords = logsQuery.data?.pages.flatMap((page) => page.records) ?? [];
    const demoRecords = demoLogs.filter((record) =>
      (!appliedProjectId || record.project_id === appliedProjectId) &&
      (!appliedEnvironmentId || record.environment_id === appliedEnvironmentId) &&
      (!appliedCategoryId && !appliedSubFeatureId || record.category_id === (appliedSubFeatureId ?? appliedCategoryId))
    );
    const sourceRecords = apiRecords.length ? apiRecords : demoRecords;
    const productNames = new Map(products.map((product) => [product.id, product.name]));
    return sourceRecords.map((record) => ({
      ...record,
      product_name: record.product_name ?? productNames.get(Number(record.product_id)) ?? productNames.get(selectedProductId ?? 0),
    }));
  }, [appliedCategoryId, appliedEnvironmentId, appliedProjectId, appliedSubFeatureId, logsQuery.data, products, selectedProductId]);
  const total = logsQuery.data?.pages[0]?.total ?? records.length;

  useEffect(() => {
    if (!selectedId && records[0]) {
      select(getRecordId(records[0], 0));
    }
  }, [records, select, selectedId]);
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        document
          .querySelector<HTMLInputElement>(
            '.log-search-panel input[aria-label="Search logs"]',
          )
          ?.focus();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const changeProduct = useCallback((nextProductId: number) => {
    setProductId(nextProductId);
    setProjectId(undefined);
    setEnvironmentId(undefined);
    setCategoryIdState(undefined);
    setSubFeatureIdState(undefined);
    setAppliedProjectId(undefined);
    setAppliedEnvironmentId(undefined);
    setAppliedCategoryId(undefined);
    setAppliedSubFeatureId(undefined);
    setRules([]);
    setAppliedRules([]);
    setQuery("");
    setSubmittedQuery("");
    setSearchRevision((current) => current + 1);
  }, []);
  const filtersDirty =
    query.trim() !== submittedQuery ||
    projectId !== appliedProjectId ||
    environmentId !== appliedEnvironmentId ||
    categoryId !== appliedCategoryId ||
    subFeatureId !== appliedSubFeatureId ||
    timeRange !== appliedTimeRange ||
    comparableRules(rules) !== comparableRules(appliedRules);
  const applyFilters = useCallback(() => {
    setSubmittedQuery(query.trim());
    setAppliedProjectId(projectId);
    setAppliedEnvironmentId(environmentId);
    setAppliedCategoryId(categoryId);
    setAppliedSubFeatureId(subFeatureId);
    setAppliedTimeRange(timeRange);
    setAppliedRules(rules.map((rule) => ({ ...rule })));
    setSearchRevision((current) => current + 1);
  }, [categoryId, environmentId, projectId, query, rules, subFeatureId, timeRange]);
  const clearFilters = useCallback(() => {
    setQuery("");
    setSubmittedQuery("");
    setProjectId(undefined);
    setEnvironmentId(undefined);
    setCategoryIdState(undefined);
    setSubFeatureIdState(undefined);
    setAppliedProjectId(undefined);
    setAppliedEnvironmentId(undefined);
    setAppliedCategoryId(undefined);
    setAppliedSubFeatureId(undefined);
    setTimeRange("all");
    setAppliedTimeRange("all");
    setRules([]);
    setAppliedRules([]);
    setSearchRevision((current) => current + 1);
  }, []);
  const selectedRecord =
    records.find(
      (record, index) => getRecordId(record, index) === selectedId,
    ) ?? null;
  const addRule = useCallback(
    (rule: SearchRule) => {
      setRules((current) => [
        ...current.filter((item) => item.field !== rule.field),
        rule,
      ]);
      setFiltersOpen(true);
    },
    [setFiltersOpen],
  );
  const loadMore = useCallback(() => {
    if (logsQuery.hasNextPage && !logsQuery.isFetchingNextPage) {
      void logsQuery.fetchNextPage();
    }
  }, [logsQuery]);

  return {
    query,
    submittedQuery,
    selectedProductId,
    projectId,
    environmentId,
    categoryId,
    subFeatureId,
    timeRange,
    rules,
    products,
    projects,
    environments,
    categories,
    subFeatures,
    favoriteFields,
    records,
    total,
    selectedRecord,
    filtersDirty,
    autoRefreshInterval,
    explorer,
    isLoading: logsQuery.isLoading,
    isFetching: logsQuery.isFetching,
    isFetchingNextPage: logsQuery.isFetchingNextPage,
    hasNextPage: Boolean(logsQuery.hasNextPage),
    isError: logsQuery.isError,
    setQuery,
    setProjectId,
    setEnvironmentId,
    setCategoryId,
    setSubFeatureId,
    setTimeRange,
    setRules,
    setAutoRefreshInterval,
    changeProduct,
    applyFilters,
    clearFilters,
    reorderFavoriteFields,
    addRule,
    loadMore,
    refresh: () => void logsQuery.refetch(),
  };
}

export type LogExplorerController = ReturnType<
  typeof useLogExplorerController
>;
