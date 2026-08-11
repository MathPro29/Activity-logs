import { Descriptions, Empty } from "antd";
import type { SearchRecord } from "@/services/log-search.service";
import {
  compactRoutePattern,
  fieldGroups,
  getCustomFieldValue,
  getLogAuthor,
  getValue,
  maskSensitive,
} from "@/utils/log-utils";

const missing = "-";

const documentLabels: Record<string, string> = {
  water: "บิลค่าน้ำ",
  central: "บิลค่าส่วนกลาง",
  insurance: "บิลประกัน",
  other: "บิลอื่น ๆ",
  clean: "รายการทำความสะอาด",
  receipt: "ใบเสร็จ",
  invoice: "ใบแจ้งหนี้",
  deposit: "เงินมัดจำ",
  fine: "ค่าปรับ",
  wallet: "กระเป๋าเงิน",
  debit_credit_note: "ใบลดหนี้/เพิ่มหนี้",
};

const businessValue = (record: SearchRecord, ...keys: string[]) =>
  getValue(
    record,
    ...keys.flatMap((key) => [
      key,
      "metadata." + key,
      "payload.metadata." + key,
      "data.metadata." + key,
    ]),
  );

const prettyFieldValue = (value: unknown): string => {
  const masked = maskSensitive(value);
  if (masked === null || masked === undefined) return "-";
  return typeof masked === "object" ? JSON.stringify(masked) : String(masked);
};

const flattenFields = (
  value: unknown,
  prefix = "",
  result: Array<[string, string]> = [],
) => {
  if (value === null || value === undefined) return result;
  if (Array.isArray(value)) {
    value.forEach((item, index) => flattenFields(item, prefix + "[" + index + "]", result));
    return result;
  }
  if (typeof value !== "object") {
    result.push([prefix || "value", prettyFieldValue(value)]);
    return result;
  }
  const entries = Object.entries(value as Record<string, unknown>);
  if (!entries.length) return result;
  entries.forEach(([key, child]) =>
    flattenFields(child, prefix ? prefix + "." + key : key, result),
  );
  return result;
};

export function SummaryCard({ record }: { record: SearchRecord }) {
  const routePattern = getValue(
    record,
    "route_pattern",
    "payload.route_pattern",
    "data.route_pattern",
  );
  const author = getLogAuthor(record);
  const actionOperation = getValue(
    record,
    "metadata.action.operation",
    "payload.metadata.action.operation",
    "data.metadata.action.operation",
  );
  const actionMethod = getValue(
    record,
    "metadata.action.method",
    "payload.metadata.action.method",
    "data.metadata.action.method",
    "method",
    "payload.request_method",
  );
  const actionPath = getValue(
    record,
    "metadata.action.resource_path",
    "payload.metadata.action.resource_path",
    "data.metadata.action.resource_path",
    "path",
    "payload.request_path",
  );
  const action =
    actionOperation !== missing
      ? actionOperation
      : [actionMethod, actionPath].filter((value) => value !== missing).join(" ") ||
        missing;
  const documentType = getCustomFieldValue(record, "type");
  const documentLabel = documentLabels[documentType] ?? documentType;
  const documentID = businessValue(record,
    "billWatersId",
    "billCentralsId",
    "billInsurancesId",
    "billOthersId",
    "invoicesId",
    "receiptsId",
    "cleansId",
  );
  const year = businessValue(record, "year");
  const month = businessValue(record, "month");
  const billingPeriod =
    year !== missing && month !== missing
      ? `${month}/${year}`
      : year !== missing
        ? year
        : month;
  const businessItems = [
    ["เอกสาร", documentLabel],
    ["เลขเอกสาร/บิล", documentID],
    ["สมาชิก/ผู้รับบริการ", businessValue(record, "membersId", "members_id")],
    ["ห้อง/ยูนิต", businessValue(record, "addressesId", "addresses_id")],
    ["อาคาร", businessValue(record, "buildingsId", "buildings_id")],
    ["งวดบิล", billingPeriod],
    ["วันที่เอกสาร", businessValue(record, "askTime", "confirmTime", "dueTime", "createdAt")],
    ["ยอดเงิน", businessValue(record, "realPrice", "price", "amount")],
    ["การดำเนินการ", action],
  ].filter(([, value]) => value !== missing);
  const items = [
    ["Action", action],
    ["Document type", getCustomFieldValue(record, "type")],
    [
      "Timestamp",
      getValue(record, "@timestamp", "timestamp", "payload.timestamp"),
    ],
    ["Level", getValue(record, "level", "payload.log_level", "payload.level")],
    [
      "Status",
      getValue(
        record,
        "payload.status_code",
        "status_code",
        "payload.status",
        "status",
      ),
    ],
    [
      "Method",
      getValue(
        record,
        "method",
        "payload.method",
        "payload.request_method",
        "data.request_method",
        "request.method",
      ),
    ],
    [
      "API path",
      getValue(
        record,
        "path",
        "request_path",
        "payload.request_path",
        "data.request_path",
        "request.path",
      ),
    ],
    ["Route pattern", compactRoutePattern(routePattern)],
    [
      "Product",
      getValue(
        record,
        "product_name",
        "payload.product",
        "payload.product_name",
        "product",
        "service",
        "product_id",
      ),
    ],
    [
      "Environment",
      getValue(
        record,
        "payload.environment",
        "payload.environment_name",
        "environment",
        "environment_id",
      ),
    ],
    [
      "Source project ID",
      getValue(record, "source_project_id", "payload.source_project_id", "data.source_project_id", "projectsId"),
    ],
    [
      "Project",
      getValue(
        record,
        "project_name",
        "project_code",
        "project_id",
        "payload.project_id",
        "data.project_id",
      ),
    ],
    [
      "Classification",
      getValue(
        record,
        "classification_status",
        "payload.classification_status",
        "data.classification_status",
        "routing_status",
      ),
    ],
    [
      "Hierarchy",
      getValue(
        record,
        "feature_full_path",
        "payload.feature_full_path",
        "data.feature_full_path",
        "raw.feature_full_path",
        "raw.payload.feature_full_path",
      ),
    ],
    [
      "Routing",
      getValue(
        record,
        "routing_method",
        "payload.routing_method",
        "data.routing_method",
      ),
    ],
    [
      "Routing status",
      getValue(
        record,
        "routing_status",
        "payload.routing_status",
        "data.routing_status",
      ),
    ],
    [
      "Route key",
      getValue(record, "route_key", "payload.route_key", "data.route_key"),
    ],
    [
      "Routing reason",
      getValue(
        record,
        "routing_reason",
        "payload.routing_reason",
        "data.routing_reason",
      ),
    ],
    [
      "Trace ID",
      getValue(
        record,
        "payload.trace_id",
        "trace_id",
        "payload.correlation_id",
        "correlation_id",
      ),
    ],
    ["Author ID", author.id ?? missing],
    ["Author name", author.name ?? missing],
    ["Author role", author.role ?? missing],
    [
      "IP",
      getValue(record, "payload.ip", "payload.client_ip", "ip", "client_ip"),
    ],
    [
      "Project ID",
      getValue(
        record,
        "metadata.actor.project_id",
        "payload.metadata.actor.project_id",
        "data.metadata.actor.project_id",
        "actor.project_id",
        "payload.actor.project_id",
        "data.actor.project_id",
        "custom_fields.project_id",
        "payload.custom_fields.project_id",
        "metadata.project_id",
        "payload.metadata.project_id",
        "payload.project_id",
        "data.project_id",
        "project_id",
      ),
    ],
    [
      "Project Name",
      getValue(
        record,
        "project_name",
        "payload.project_name",
        "data.project_name",
      ),
    ],
  ];
  const error = getValue(
    record,
    "payload.error_message",
    "error_message",
    "payload.error",
    "error",
  );

  return (
    <section className="log-summary" aria-label="Log summary">
      {businessItems.length > 0 && (
        <section className="log-summary__business" aria-label="Business summary">
          <h3>สรุปรายการ</h3>
          <div className="log-summary__grid">
            {businessItems.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd title={value}>{value}</dd>
              </div>
            ))}
          </div>
        </section>
      )}
      <div className="log-summary__grid">
        {items.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd title={value}>{value}</dd>
          </div>
        ))}
      </div>
      {error !== missing && (
        <div className="log-summary__error">
          <dt>Error message</dt>
          <dd>{error}</dd>
        </div>
      )}
    </section>
  );
}

export function PrettyLogView({ record }: { record: SearchRecord }) {
  const type = getCustomFieldValue(record, "type");
  const action = getValue(
    record,
    "metadata.action.operation",
    "payload.metadata.action.operation",
    "data.metadata.action.operation",
    "path",
    "payload.request_path",
  );
  const year = businessValue(record, "year");
  const month = businessValue(record, "month");
  const period =
    year !== missing && month !== missing ? month + "/" + year : missing;
  const incomingFields = flattenFields(fieldGroups(record).requestBody);
  const items = [
    ["ประเภทเอกสาร", documentLabels[type] ?? type],
    ["การดำเนินการ", action],
    ["เลขบิล", businessValue(record, "billWatersId", "billCentralsId", "billInsurancesId", "billOthersId")],
    ["ใบแจ้งหนี้/ใบเสร็จ", businessValue(record, "invoicesId", "receiptsId")],
    ["สมาชิก", businessValue(record, "membersId")],
    ["ห้อง/ยูนิต", businessValue(record, "addressesId")],
    ["อาคาร", businessValue(record, "buildingsId")],
    ["งวด", period],
    ["วันที่เอกสาร", businessValue(record, "askTime", "confirmTime", "dueTime", "createdAt")],
    ["ยอดเงิน", businessValue(record, "realPrice", "price", "amount")],
  ].filter(([, value]) => value !== missing);

  if (!items.length) {
    return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="ไม่มีข้อมูลสำหรับสรุป" />;
  }

  return (
    <section className="log-pretty-view" aria-label="Pretty log view">
      <Descriptions bordered size="small" column={1} items={items.map(([label, value]) => ({
        key: label,
        label,
        children: value,
      }))} />
      {incomingFields.length > 0 && (
        <>
          <h3>ข้อมูลที่ส่งมา</h3>
          <Descriptions bordered size="small" column={1} items={incomingFields.map(([label, value]) => ({
            key: label,
            label,
            children: value,
          }))} />
        </>
      )}
    </section>
  );
}
