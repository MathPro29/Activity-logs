import type { ReactNode } from "react";
import { Card as AntCard } from "antd";
import {
  CloseCircleOutlined,
  FileTextOutlined,
  InfoCircleOutlined,
  WarningOutlined,
} from "@ant-design/icons";

export interface LogEntry {
  level?: string;
  severity?: string;
  status?: string;
}

export interface LogsStatusCardProps {
  logs?: LogEntry[];
  loading?: boolean;
}

type StatusCardConfig = {
  key: string;
  title: string;
  color: string;
  icon: ReactNode;
  matches?: (log: LogEntry) => boolean;
};

const getLevel = (log: LogEntry) =>
  (log.level || log.severity || log.status || "").toLowerCase();

const statusCards: StatusCardConfig[] = [
  {
    key: "total",
    title: "Total Logs",
    color: "#6647F0",
    icon: <FileTextOutlined />,
  },
  {
    key: "error",
    title: "Error Logs",
    color: "#FF3D89",
    icon: <CloseCircleOutlined />,
    matches: (log) => ["error", "fatal", "critical"].includes(getLevel(log)),
  },
  {
    key: "warning",
    title: "Warning Logs",
    color: "#D4B106",
    icon: <WarningOutlined />,
    matches: (log) => ["warning", "warn"].includes(getLevel(log)),
  },
  {
    key: "info",
    title: "Info Logs",
    color: "#1890FF",
    icon: <InfoCircleOutlined />,
    matches: (log) => ["info", "debug", "trace"].includes(getLevel(log)),
  },
];

const LogsStatusCard = ({
  logs = [],
  loading = false,
}: LogsStatusCardProps) => {
  const getValue = (card: StatusCardConfig) => {
    if (!card.matches) return logs.length;
    return logs.filter(card.matches).length;
  };

  return (
    <section
      aria-label="Log status summary"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {statusCards.map((card) => (
        <AntCard
          key={card.key}
          bordered={false}
          loading={loading}
          className="h-full shadow-sm transition-shadow hover:shadow-md"
          styles={{ body: { padding: 20 } }}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="mb-2 text-sm text-black/45">{card.title}</p>
              <p className="m-0 text-2xl font-semibold text-black/85">
                {getValue(card).toLocaleString()}
              </p>
            </div>
            <span
              aria-hidden="true"
              className="flex h-10 w-10 items-center justify-center rounded-xl text-lg"
              style={{ color: card.color, backgroundColor: `${card.color}18` }}
            >
              {card.icon}
            </span>
          </div>
        </AntCard>
      ))}
    </section>
  );
};

export default LogsStatusCard;
