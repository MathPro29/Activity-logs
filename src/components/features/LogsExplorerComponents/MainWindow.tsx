import { useState } from "react";
import { Card, Empty, Tag, Typography } from "antd";
import PayloadViewer from "./PayloadViewer";

const { Text } = Typography;

type LogRecord = {
  id: string;
  timestamp: string;
  level: "ERROR" | "WARN" | "INFO";
  message: string;
  service: string;
  payload: Record<string, unknown>;
};

const sampleLogs: LogRecord[] = [
  {
    id: "log-001",
    timestamp: "2026-07-20 15:20:42",
    level: "ERROR",
    message: "Failed to connect to Elasticsearch",
    service: "ingestion-worker",
    payload: { retry: 3, host: "elasticsearch", status: 503 },
  },
  {
    id: "log-002",
    timestamp: "2026-07-20 15:20:38",
    level: "WARN",
    message: "Queue processing is slower than expected",
    service: "queue-worker",
    payload: { queue: "log-ingestion", pending: 128, latency_ms: 860 },
  },
  {
    id: "log-003",
    timestamp: "2026-07-20 15:20:31",
    level: "INFO",
    message: "Log batch indexed successfully",
    service: "search-api",
    payload: { batch_size: 50, index: "omnilogs-2026.07.20", duration_ms: 142 },
  },
];

const levelColor: Record<LogRecord["level"], string> = {
  ERROR: "error",
  WARN: "warning",
  INFO: "processing",
};

const MainWindow = () => {
  const [selectedLog, setSelectedLog] = useState<LogRecord | undefined>(
    sampleLogs[0],
  );

  return (
    <section
      aria-label="Logs and payload viewer"
      className="mt-4 grid min-h-[560px] grid-cols-1 gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(280px,1fr)]"
    >
      <Card
        title="Logs"
        bordered={false}
        className="min-w-0 shadow-sm"
        styles={{ body: { padding: 0 } }}
      >
        <div className="max-h-[620px] overflow-y-auto">
          {sampleLogs.length > 0 ? (
            sampleLogs.map((log) => (
              <button
                key={log.id}
                type="button"
                onClick={() => setSelectedLog(log)}
                className={`block w-full border-b border-black/5 px-5 py-4 text-left transition-colors hover:bg-[#faf9ff] ${
                  selectedLog?.id === log.id ? "bg-[#f0edff]" : "bg-white"
                }`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Tag color={levelColor[log.level]}>{log.level}</Tag>
                  <Text type="secondary" className="text-xs">
                    {log.timestamp}
                  </Text>
                  <Text type="secondary" className="text-xs">
                    {log.service}
                  </Text>
                </div>
                <p className="mb-0 mt-2 truncate text-sm text-black/85">
                  {log.message}
                </p>
              </button>
            ))
          ) : (
            <Empty className="py-16" description="ไม่พบ logs" />
          )}
        </div>
      </Card>

      <PayloadViewer log={selectedLog} />
    </section>
  );
};

export default MainWindow;

