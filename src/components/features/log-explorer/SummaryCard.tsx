import type { SearchRecord } from "@/services/log-search.service";
import { getValue } from "@/features/log-explorer/log-utils";

const missing = "—";

export function SummaryCard({ record }: { record: SearchRecord }) {
  const duration = getValue(record, "latency_ms", "payload.duration_ms", "data.duration_ms", "duration_ms", "payload.response_time_ms", "response_time_ms");
  const items = [
    ["Timestamp", getValue(record, "@timestamp", "timestamp", "payload.timestamp")],
    ["Level", getValue(record, "level", "payload.log_level", "payload.level")],
    ["Status", getValue(record, "payload.status_code", "status_code", "payload.status", "status")],
    ["Response time", duration === missing ? missing : `${duration} ms`],
    ["Method", getValue(record, "method", "payload.method", "payload.request_method", "data.request_method", "request.method")],
    ["URL", getValue(record, "url", "path", "payload.url", "payload.request_path", "data.url", "data.request_path", "request.url", "request.path")],
    ["Product", getValue(record, "product_name", "payload.product", "payload.product_name", "product", "service", "product_id")],
    ["Environment", getValue(record, "payload.environment", "payload.environment_name", "environment", "environment_id")],
    ["Trace ID", getValue(record, "payload.trace_id", "trace_id", "payload.correlation_id", "correlation_id")],
    ["User", getValue(record, "payload.user", "payload.user_id", "payload.username", "user", "user_id")],
    ["IP", getValue(record, "payload.ip", "payload.client_ip", "ip", "client_ip")],
  ];
  const error = getValue(record, "payload.error_message", "error_message", "payload.error", "error");

  return <section className="log-summary" aria-label="Log summary">
    <div className="log-summary__grid">{items.map(([label, value]) => <div key={label}><dt>{label}</dt><dd title={value}>{value}</dd></div>)}</div>
    {error !== missing && <div className="log-summary__error"><dt>Error message</dt><dd>{error}</dd></div>}
  </section>;
}
