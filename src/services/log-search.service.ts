import { apiClient } from "@/api";

export type SearchOperator = "eq" | "neq" | "contains" | "gt" | "gte" | "lt" | "lte" | "exists" | "not_exists";


export interface SearchRule {
  id: string;
  field: string;
  label: string;
  type: "text" | "number" | "keyword";
  operator: SearchOperator;
  value?: string | number;
  enabled: boolean;
}

export interface SearchModel {
  version: 1;
  scope: { product_id: number; environment_id?: number; project_id?: number; category_id?: number };
  time_range: { field: "@timestamp"; type: "relative"; value: string };
  root: {
    type: "group";
    operator: "AND" | "OR";
    children: Array<{
      type: "condition";
      field: string;
      data_type: SearchRule["type"];
      operator: SearchOperator;
      value?: string | number;
      enabled: boolean;
    }>;
  };
  page_size: number;
}

export interface SearchRecord {
  id?: string;
  log_id?: string;
  "@timestamp"?: string;
  timestamp?: string;
  level?: string;
  service?: string;
  message?: string;
  payload?: Record<string, unknown>;
  [key: string]: unknown;
}

interface Envelope<T> {
  data: T;
  meta?: { total?: number; page?: number; perPage?: number; totalPage?: number };
}

export const logSearchService = {
  execute: async (model: SearchModel, page = 1, perPage = 20) => {
    const params: Record<string, unknown> = {
      product_id: model.scope.product_id,
      page,
      per_page: perPage,
    };



    if (model.scope.project_id) {
      params.project_id = model.scope.project_id;
    }

    if (model.scope.environment_id) {
      params.environment_id = model.scope.environment_id;
    }

    if (model.scope.category_id) {
      params.category_id = model.scope.category_id;
    }

    if (model.time_range?.value && model.time_range.value !== "all") {
      params.time_range = model.time_range.value;
      const now = new Date();
      const val = model.time_range.value;
      const num = parseInt(val, 10);
      if (!isNaN(num) && num > 0) {
        if (val.endsWith("m")) {
          now.setMinutes(now.getMinutes() - num);
          params.date_from = now.toISOString();
        } else if (val.endsWith("h")) {
          now.setHours(now.getHours() - num);
          params.date_from = now.toISOString();
        } else if (val.endsWith("d")) {
          now.setDate(now.getDate() - num);
          params.date_from = now.toISOString();
        }
      }
    }

    for (const child of model.root.children) {
      if (!child.enabled || child.value === undefined || child.value === "") continue;
      const fieldStr = String(child.field).toLowerCase();
      if (fieldStr.includes("log_level") || fieldStr.includes("level")) {
        params.level = String(child.value);
      } else if (fieldStr.includes("message") || fieldStr.includes("text")) {
        params.keyword = String(child.value);
      } else if (fieldStr.includes("trace_id")) {
        params.trace_id = String(child.value);
      } else if (fieldStr.includes("request_id")) {
        params.request_id = String(child.value);
      } else if (fieldStr.includes("status_code")) {
        params.status_code = String(child.value);
      } else if (fieldStr === "source_id" || fieldStr.endsWith(".source_id")) {
        params.source_id = String(child.value);
      } else if (fieldStr.includes("event_type") || fieldStr.includes("log_type")) {
        params.log_type = String(child.value);
      } else if (fieldStr.includes("category_id") || fieldStr === "category_id") {
        params.category_id = String(child.value);
      } else if (params.custom_field_path === undefined) {
        params.custom_field_path = child.field;
        params.custom_field_value = String(child.value);
      }
    }
    const response = await apiClient.get<Envelope<SearchRecord[]>>("/v1/logs", { params });
    return {
      records: response.data.data ?? [],
      total: response.data.meta?.total ?? response.data.data?.length ?? 0,
    };
  },
};
