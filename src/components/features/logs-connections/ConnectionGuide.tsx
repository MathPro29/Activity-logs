import { CopyOutlined } from "@ant-design/icons";
import { Button, Tabs, message } from "antd";

const copy = async (value: string) => { await navigator.clipboard.writeText(value); message.success("Copied"); };
const exampleData = { timestamp: new Date().toISOString(), level: "INFO", service: "YOUR_SERVICE", request_path: "/health", request_method: "GET", message: "Omnilogs connection test" };

export function ConnectionGuide({ productId, secret = "YOUR_API_KEY" }: { productId?: number; environmentCode?: string; secret?: string }) {
  const slug = productId ? `product-${productId}` : "product";
  const body = { queue_key: `${slug}-web-logs`, source_type: "SERVICE", source_platform: "HTTP", logs: [{ sequence_no: 1, source_type: "SERVICE", source_platform: "HTTP", data: { ...exampleData, service: `${slug}-web` } }] };
  const curl = `curl --request POST \\
  --url ${(import.meta.env.VITE_API_BASE_URL || "http://localhost:2910/api")}/v1/ingest/logs \\
  --header "X-API-Key: ${secret}" \\
  --header "Content-Type: application/json" \\
  --data '${JSON.stringify(body, null, 2)}'`;
  return <section className="connection-guide"><div><h3>Connection guide</h3><span>POST /api/v1/ingest/logs</span></div><pre>{curl}</pre><Button icon={<CopyOutlined />} onClick={() => void copy(curl)}>Copy cURL example</Button><Tabs items={[{ key: "payload", label: "Payload", children: <div className="connection-example"><pre>{JSON.stringify(body, null, 2)}</pre><Button size="small" icon={<CopyOutlined />} onClick={() => void copy(JSON.stringify(body, null, 2))}>Copy JSON</Button></div> }]} /></section>;
}