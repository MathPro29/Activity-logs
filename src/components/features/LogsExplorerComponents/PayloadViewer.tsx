import { useState } from "react";
import {
  Button,
  Card,
  Descriptions,
  Empty,
  Space,
  Tag,
  Typography,
  message,
} from "antd";
import {
  CopyOutlined,
  ExpandAltOutlined,
  ShrinkOutlined,
  DeleteOutlined,
} from "@ant-design/icons";

interface PayloadViewerProps {
  log?: {
    id: string;
    timestamp: string;
    level: string;
    message: string;
    service: string;
    payload: Record<string, unknown>;
  };
  onClear?: () => void;
}

type ViewMode = "summary" | "raw";

const PayloadViewer = ({ log, onClear }: PayloadViewerProps) => {
  const [viewMode, setViewMode] = useState<ViewMode>("summary");
  const [isExpanded, setIsExpanded] = useState(false);

  const rawPayload = log ? JSON.stringify(log.payload, null, 2) : "";
  const rawLog = log ? JSON.stringify(log, null, 2) : "";

  const copyToClipboard = async (value: string, label: string) => {
    if (!value) return;

    try {
      await navigator.clipboard.writeText(value);
      message.success(`${label} copied`);
    } catch {
      message.error("ไม่สามารถคัดลอกข้อมูลได้");
    }
  };

  return (
    <Card
      title="Payload & Metadata"
      bordered={false}
      className={`min-w-0 shadow-sm ${isExpanded ? "lg:col-span-2" : ""}`}
      extra={
        <Space size="small">
          <Button
            aria-label="คัดลอก payload"
            icon={<CopyOutlined />}
            size="small"
            disabled={!log}
            onClick={() => copyToClipboard(rawPayload, "Payload")}
          >
            <span className="hidden sm:inline">Copy payload</span>
          </Button>
          <Button
            aria-label={isExpanded ? "ย่อ panel" : "ขยาย panel"}
            icon={isExpanded ? <ShrinkOutlined /> : <ExpandAltOutlined />}
            size="small"
            disabled={!log}
            onClick={() => setIsExpanded((expanded) => !expanded)}
          />
          <Button
            aria-label="ล้าง log ที่เลือก"
            icon={<DeleteOutlined />}
            size="small"
            danger
            disabled={!log}
            onClick={onClear}
          />
        </Space>
      }
      styles={{ body: { padding: 20 } }}
    >
      {log ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2 border-b border-black/5 pb-3">
            <Button
              type={viewMode === "summary" ? "primary" : "text"}
              size="small"
              onClick={() => setViewMode("summary")}
            >
              Summary
            </Button>
            <Button
              type={viewMode === "raw" ? "primary" : "text"}
              size="small"
              onClick={() => setViewMode("raw")}
            >
              Raw
            </Button>
            <Button
              type="link"
              size="small"
              icon={<CopyOutlined />}
              onClick={() => copyToClipboard(rawLog, "Log")}
            >
              Copy all
            </Button>
          </div>

          {viewMode === "summary" ? (
            <>
              <Descriptions
                column={1}
                size="small"
                items={[
                  { key: "id", label: "Log ID", children: log.id },
                  {
                    key: "level",
                    label: "Level",
                    children: <Tag>{log.level}</Tag>,
                  },
                  { key: "service", label: "Service", children: log.service },
                  { key: "timestamp", label: "Time", children: log.timestamp },
                ]}
              />
              <div>
                <Typography.Text strong>Message</Typography.Text>
                <p className="mb-0 mt-2 break-words text-sm text-black/65">
                  {log.message}
                </p>
              </div>
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Typography.Text strong>Payload</Typography.Text>
                  <Button
                    type="link"
                    size="small"
                    icon={<CopyOutlined />}
                    onClick={() => copyToClipboard(rawPayload, "Payload")}
                  >
                    Copy
                  </Button>
                </div>
                <pre className="mt-2 max-h-[300px] overflow-auto rounded-lg border border-[#e9e6f3] bg-[#faf9fc] p-3 text-xs leading-6 text-[#302c3a]">
                  {rawPayload}
                </pre>
              </div>
            </>
          ) : (
            <pre className="max-h-[520px] overflow-auto rounded-lg border border-[#e9e6f3] bg-[#faf9fc] p-4 text-xs leading-6 text-[#302c3a]">
              {rawLog}
            </pre>
          )}
        </div>
      ) : (
        <Empty description="เลือก log เพื่อดู payload และ metadata" />
      )}
    </Card>
  );
};

export default PayloadViewer;

