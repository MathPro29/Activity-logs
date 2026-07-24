import type {
  LiveLog,
  LiveTailEnvironment,
  LiveTailProduct,
} from "../types/liveTail.types";

type UnknownRecord = Record<string, unknown>;

function asRecord(value: unknown): UnknownRecord {
  return typeof value === "object" && value !== null
    ? (value as UnknownRecord)
    : {};
}

function first<T>(...values: unknown[]): T | undefined {
  return values.find((value) => value !== undefined && value !== null) as
    | T
    | undefined;
}

function normalizeEnvironment(value: unknown): LiveTailEnvironment {
  const environment = asRecord(value);
  return {
    environmentId:
      first<number>(
        environment.environment_id,
        environment.environmentId,
      ) ?? 0,
    environmentCode:
      first<string>(
        environment.environment_code,
        environment.environmentCode,
      ) ?? "",
    environmentName:
      first<string>(
        environment.environment_name,
        environment.environmentName,
      ) ?? "",
  };
}

export function normalizeLiveTailProduct(value: unknown): LiveTailProduct {
  const product = asRecord(value);
  const environments = first<unknown[]>(
    product.environments,
    product.product_environments,
    product.productEnvironments,
  );

  return {
    productId:
      first<number>(product.product_id, product.productId, product.id) ?? 0,
    productCode:
      first<string>(product.product_code, product.productCode) ?? "",
    productName:
      first<string>(product.product_name, product.productName, product.name) ??
      "",
    productEnvironments: (environments ?? []).map(normalizeEnvironment),
  };
}

export function normalizeLiveLog(value: unknown): LiveLog {
  const log = asRecord(value);
  const payload = asRecord(log.payload);

  return {
    logId:
      first<string>(log.log_id, log.logId) ??
      `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    timestamp: first<string>(log.timestamp, log["@timestamp"]) ?? null,
    level: first<string>(log.level, payload.log_level) ?? null,
    logType: first<string>(log.log_type, payload.event_type) ?? null,
    message: first<string>(log.message, payload.message) ?? null,
    method: first<string>(log.method, payload.request_method) ?? null,
    path: first<string>(log.path, payload.request_path) ?? null,
    traceId: first<string>(log.trace_id, payload.trace_id) ?? null,
    requestId:
      first<string>(log.request_id, payload.source_request_id) ?? null,
    statusCode: first<number>(log.status_code, payload.status_code) ?? null,
    latencyMs: first<number>(log.latency_ms, payload.duration_ms) ?? null,
    raw: asRecord(log.raw ?? value),
  };
}

export function liveLogLevelClass(level?: string | null): string {
  switch ((level ?? "").toUpperCase()) {
    case "ERROR":
    case "FATAL":
      return "bg-red-100 text-red-700";
    case "WARN":
    case "WARNING":
      return "bg-amber-100 text-amber-700";
    case "DEBUG":
      return "bg-sky-100 text-sky-700";
    default:
      return "bg-emerald-100 text-emerald-700";
  }
}
