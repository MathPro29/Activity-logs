export type LiveTailConnectionState =
  | "idle"
  | "connecting"
  | "connected"
  | "error";

export interface LiveTailEnvironment {
  environmentId: number;
  environmentCode: string;
  environmentName: string;
}

export interface LiveTailProduct {
  productId: number;
  productCode: string;
  productName: string;
  productEnvironments: LiveTailEnvironment[];
}

export interface LiveLog {
  logId: string;
  timestamp?: string | null;
  level?: string | null;
  logType?: string | null;
  message?: string | null;
  method?: string | null;
  path?: string | null;
  traceId?: string | null;
  requestId?: string | null;
  statusCode?: number | null;
  latencyMs?: number | null;
  raw?: Record<string, unknown>;
}
