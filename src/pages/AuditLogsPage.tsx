import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { TableColumnsType } from "antd";
import {
  Button,
  Flex,
  Space,
  Tag,
  Typography,
} from "antd";
import { AuditOutlined, EyeOutlined } from "@ant-design/icons";
import dayjs, { type Dayjs } from "dayjs";
import { auditService, type AuditLog, type AuditLogFilters } from "@/services";
import "@/styles/pages/audit-logs.css";
import RefreshButton from "@/components/global/RefreshButton";
import FilterCard from "@/components/features/AuditsComponents/FiltersCard";
import TableCard from "@/components/features/AuditsComponents/Card";
import { AuditDetailDrawer } from "@/components/features";

const { Title, Text } = Typography;

type DateRange = [Dayjs | null, Dayjs | null] | null;

const resultColor: Record<string, string> = {
  SUCCESS: "success",
  FAILED: "error",
  DENIED: "warning",
};

const methodColor: Record<string, string> = {
  GET: "blue",
  POST: "green",
  PUT: "gold",
  PATCH: "purple",
  DELETE: "red",
};

function readableAction(action: string) {
  return action
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}


export function AuditLogsPage() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [keywordInput, setKeywordInput] = useState("");
  const [keyword, setKeyword] = useState("");
  const [action, setAction] = useState<string>();
  const [resourceType, setResourceType] = useState<string>();
  const [result, setResult] = useState<string>();
  const [dateRange, setDateRange] = useState<DateRange>(null);
  const [selectedAuditId, setSelectedAuditId] = useState<string>();

  const filters = useMemo<AuditLogFilters>(
    () => ({
      page,
      per_page: pageSize,
      keyword: keyword || undefined,
      action,
      resource_type: resourceType,
      result,
      date_from: dateRange?.[0]?.toISOString(),
      date_to: dateRange?.[1]?.toISOString(),
    }),
    [page, pageSize, keyword, action, resourceType, result, dateRange],
  );

  const audits = useQuery({
    queryKey: ["audit-logs", filters],
    queryFn: () => auditService.list(filters),
  });

  const resetFilters = () => {
    setKeywordInput("");
    setKeyword("");
    setAction(undefined);
    setResourceType(undefined);
    setResult(undefined);
    setDateRange(null);
    setPage(1);
  };

  const columns: TableColumnsType<AuditLog> = [
    {
      title: "เวลา",
      dataIndex: "created_at",
      width: 178,
      render: (value?: string) => (
        <div>
          <Text strong>{value ? dayjs(value).format("DD MMM YYYY") : "—"}</Text>
          <br />
          <Text type="secondary" className="audit-time">
            {value ? dayjs(value).format("HH:mm:ss") : ""}
          </Text>
        </div>
      ),
    },
    {
      title: "Activity",
      dataIndex: "action",
      width: 230,
      render: (value: string, record) => (
        <Space size={10}>
          <span className="audit-activity-icon">
            <AuditOutlined />
          </span>
          <div>
            <Text strong>{readableAction(value)}</Text>
            <br />
            <Text type="secondary" className="audit-resource">
              {record.resource_type}
              {record.resource_id ? ` · ${record.resource_id}` : ""}
            </Text>
          </div>
        </Space>
      ),
    },
    {
      title: "Actor",
      dataIndex: "actor_user_id",
      width: 120,
      render: (value?: number) =>
        value ? (
          <Text>User #{value}</Text>
        ) : (
          <Text type="secondary">System</Text>
        ),
    },
    {
      title: "Request",
      key: "request",
      ellipsis: true,
      render: (_, record) => (
        <Space size={8}>
          {record.method && (
            <Tag
              color={methodColor[record.method] || "default"}
              bordered={false}
            >
              {record.method}
            </Tag>
          )}
          <Text code className="audit-path">
            {record.path || "—"}
          </Text>
        </Space>
      ),
    },
    {
      title: "Result",
      dataIndex: "result",
      width: 112,
      render: (value: string) => (
        <Tag color={resultColor[value] || "default"} bordered={false}>
          {value}
        </Tag>
      ),
    },
    {
      title: "",
      key: "detail",
      width: 54,
      fixed: "right",
      render: (_, record) => (
        <Button
          type="text"
          shape="circle"
          aria-label="ดูรายละเอียด"
          icon={<EyeOutlined />}
          onClick={() => setSelectedAuditId(record.audit_id)}
        />
      ),
    },
  ];

  return (
    <div className="audit-page">
      <Flex justify="space-between" align="flex-start" gap={16} wrap>
        <div>
          <Space size={10}>
            <Title level={2} className="audit-title">
              Audit Logs
            </Title>
          </Space>
          <br />
        </div>
        <RefreshButton filters={filters} />
      </Flex>

      <FilterCard
        keywordInput={keywordInput}
        setKeywordInput={setKeywordInput}
        setKeyword={setKeyword}
        action={action}
        setAction={setAction}
        resourceType={resourceType}
        setResourceType={setResourceType}
        result={result}
        setResult={setResult}
        dateRange={dateRange}
        setDateRange={setDateRange}
        setPage={setPage}
        resetFilters={resetFilters}
      />

      <TableCard
        columns={columns}
        audits={audits}
        page={page}
        pageSize={pageSize}
        setPage={setPage}
        setPageSize={setPageSize}
        setSelectedAuditId={setSelectedAuditId}
      />

      <AuditDetailDrawer
        selectedAuditId={selectedAuditId}
        onClose={() => setSelectedAuditId(undefined)}
      />
    </div>
  );
}
