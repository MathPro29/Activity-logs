import type { SearchRecord } from "@/services/log-search.service";

export const getRecordId = (record: SearchRecord, index = 0) =>
  String(record.id ?? record.log_id ?? `${record["@timestamp"] ?? record.timestamp ?? "log"}-${index}`);

export const getValue = (record: SearchRecord, ...paths: string[]) => {
  const raw = record.raw && typeof record.raw === "object" ? (record.raw as Record<string, unknown>) : undefined;
  const payload = record.payload && typeof record.payload === "object" ? (record.payload as Record<string, unknown>) : undefined;
  const data = record.data && typeof record.data === "object" ? (record.data as Record<string, unknown>) : undefined;
  const rawPayload = raw?.payload && typeof raw.payload === "object" ? (raw.payload as Record<string, unknown>) : undefined;
  const rawData = raw?.data && typeof raw.data === "object" ? (raw.data as Record<string, unknown>) : undefined;

  const sources = [record, payload, data, raw, rawPayload, rawData].filter(Boolean) as Record<string, unknown>[];

  for (const path of paths) {
    for (const source of sources) {
      const value = path.split(".").reduce<unknown>((current, key) => {
        if (current && typeof current === "object") return (current as Record<string, unknown>)[key];
        return undefined;
      }, source);
      if (value !== undefined && value !== null && value !== "") return String(value);
    }
  }
  return "—";
};


export const getCustomFieldValue = (record: SearchRecord, fieldPath: string) => {
  const normalizedPath = fieldPath.replace(/^\$\.?/, "").replace(/^payload\.custom_fields\.?/, "").replace(/^custom_fields\.?/, "");
  if (!normalizedPath) return getValue(record, "custom_fields", "payload.custom_fields", "data.custom_fields");
  return getValue(
    record,
    `custom_fields.${normalizedPath}`,
    `payload.custom_fields.${normalizedPath}`,
    `data.custom_fields.${normalizedPath}`,
    normalizedPath,
    `payload.${normalizedPath}`,
    `data.${normalizedPath}`,
  );
};

const sensitivePattern = /(password|passwd|secret|token|authorization|api[_-]?key|cookie|session)/i;

export const maskSensitive = (value: unknown, key = ""): unknown => {
  if (sensitivePattern.test(key)) return "••••••••";
  if (Array.isArray(value)) return value.map((item) => maskSensitive(item));
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([childKey, childValue]) => [
        childKey,
        maskSensitive(childValue, childKey),
      ]),
    );
  }
  return value;
};

export const fieldGroups = (record: SearchRecord) => {
  const raw = ((record.raw ?? {}) as Record<string, unknown>) || {};
  const payload = ((record.payload ?? record.data ?? raw.data ?? raw.payload ?? {}) as Record<string, unknown>) || {};
  const compact = (value: Record<string, unknown>) => Object.fromEntries(Object.entries(value).filter(([, item]) => item !== undefined && item !== null && item !== ""));
  const request = ((payload.request ?? record.request) as Record<string, unknown> | undefined) ?? compact({
    request_id: record.request_id ?? payload.source_request_id,
    method: record.method ?? payload.request_method,
    path: record.path ?? payload.request_path,
    url: record.url ?? payload.url,
    headers: record.request_headers ?? payload.request_headers,
    body: record.request_payload ?? payload.request_payload,
  });
  const response = ((payload.response ?? record.response) as Record<string, unknown> | undefined) ?? compact({
    status_code: record.status_code ?? payload.status_code,
    duration_ms: record.latency_ms ?? payload.duration_ms,
    headers: record.response_headers ?? payload.response_headers,
    body: record.response_payload ?? payload.response_payload,
    error_code: record.error_code ?? payload.error_code,
    error_message: record.error_message ?? payload.error_message,
  });
  return {
    request,
    response,
    headers: request.headers ?? record.request_headers ?? payload.request_headers ?? payload.headers ?? record.headers ?? {},
    query: request.query ?? request.query_params ?? payload.query_params ?? {},
    body: request.body ?? record.request_payload ?? payload.request_payload ?? payload.body ?? {},
    metadata: payload.metadata ?? record.metadata ?? compact({ product_id: record.product_id ?? raw.product_id, environment_id: record.environment_id ?? raw.environment_id, source_id: record.source_id ?? raw.source_id, log_type: record.log_type ?? payload.event_type }),
    trace: payload.trace ?? record.trace ?? compact({ request_id: record.request_id ?? payload.source_request_id, trace_id: record.trace_id ?? payload.trace_id, correlation_id: payload.correlation_id, span_id: payload.span_id, parent_span_id: payload.parent_span_id }),
    custom: record.custom_fields ?? payload.custom_fields ?? {},
  };
};