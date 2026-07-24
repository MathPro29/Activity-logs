import { useState } from "react";
import { Form, Input, Select, Button, Card, Tag, Alert, message } from "antd";
import { KeyOutlined, CopyOutlined, WarningOutlined, CheckOutlined, SafetyCertificateOutlined } from "@ant-design/icons";
import type { GeneratedApiKeyInfo } from "@/features/product-setup/types/productSetup.types";
import { getSetupErrorMessage } from "@/features/product-setup/utils/setupError";

interface ApiKeyFormValues {
  key_name: string;
  environment_code: string;
  expiration: string;
  description?: string;
}

interface ApiKeyStepProps {
  productName: string;
  productCode: string;
  generatedKey: GeneratedApiKeyInfo | null;
  onGenerate: (values: ApiKeyFormValues) => Promise<void>;
  isGenerating?: boolean;
}

export function ApiKeyStep({ productName, productCode, generatedKey, onGenerate, isGenerating = false }: ApiKeyStepProps) {
  const [form] = Form.useForm<ApiKeyFormValues>();
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedEnv, setCopiedEnv] = useState(false);
  const [copiedCurl, setCopiedCurl] = useState(false);

  const handleSubmit = async (values: ApiKeyFormValues) => {
    try {
      await onGenerate(values);
      message.success("API Key generated successfully");
    } catch (error: unknown) {
      message.error(getSetupErrorMessage(error, "Failed to generate API Key"));
    }
  };

  const handleCopy = (text: string, type: "key" | "env" | "curl") => {
    navigator.clipboard.writeText(text);
    if (type === "key") {
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 2000);
    } else if (type === "env") {
      setCopiedEnv(true);
      setTimeout(() => setCopiedEnv(false), 2000);
    } else if (type === "curl") {
      setCopiedCurl(true);
      setTimeout(() => setCopiedCurl(false), 2000);
    }
    message.success("Copied to clipboard!");
  };

  const baseUrl = window.location.origin;

  const envSnippet = `OMNILOGS_BASE_URL=${baseUrl}
OMNILOGS_API_KEY=${generatedKey?.raw_key || "YOUR_API_KEY"}
OMNILOGS_PRODUCT_CODE=${productCode}
OMNILOGS_ENVIRONMENT_CODE=${generatedKey?.environment_code || "DEV"}`;

  const curlSnippet = `curl --request POST \\
  --url ${baseUrl}/api/v1/logs/ingest \\
  --header "Authorization: Bearer ${generatedKey?.raw_key || "YOUR_API_KEY"}" \\
  --header "Content-Type: application/json" \\
  --header "X-Product-Code: ${productCode}" \\
  --header "X-Environment-Code: ${generatedKey?.environment_code || "DEV"}" \\
  --data '{
    "timestamp": "${new Date().toISOString()}",
    "level": "INFO",
    "message": "OmniLogs connection test",
    "service": "setup-test"
  }'`;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-bold text-zinc-900">Step 5: Generate API Key</h2>
        <p className="text-sm text-zinc-500 mt-1">
          Create an Ingestion API Key to send logs for <strong className="text-zinc-900">{productName}</strong>. Development (DEV) is selected by default for initial setup.
        </p>
      </div>

      {!generatedKey ? (
        <Card className="border-zinc-200 shadow-sm rounded-lg">
          <Form
            form={form}
            layout="vertical"
            initialValues={{
              key_name: `${productName} Development Key`,
              environment_code: "DEV",
              expiration: "365d",
              description: "Initial API Key created during Product Setup",
            }}
            onFinish={handleSubmit}
            requiredMark={false}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Form.Item
                name="key_name"
                label={<span className="font-medium text-zinc-700">API Key Name *</span>}
                rules={[{ required: true, message: "Please enter API Key name" }]}
              >
                <Input placeholder="e.g. Daywork Development Key" size="large" />
              </Form.Item>

              <Form.Item
                name="environment_code"
                label={<span className="font-medium text-zinc-700">Environment *</span>}
                rules={[{ required: true, message: "Please select environment" }]}
              >
                <Select size="large">
                  <Select.Option value="DEV">
                    <span className="font-medium text-blue-600">DEV</span> - Development (Recommended)
                  </Select.Option>
                  <Select.Option value="PROD">
                    <span className="font-medium text-emerald-600">PROD</span> - Production
                  </Select.Option>
                </Select>
              </Form.Item>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Form.Item
                name="expiration"
                label={<span className="font-medium text-zinc-700">Expiration</span>}
              >
                <Select size="large">
                  <Select.Option value="30d">30 Days</Select.Option>
                  <Select.Option value="90d">90 Days</Select.Option>
                  <Select.Option value="365d">1 Year (Default)</Select.Option>
                  <Select.Option value="never">Never Expires</Select.Option>
                </Select>
              </Form.Item>

              <div>
                <label className="font-medium text-zinc-700 block mb-2">Default Scope / Permission</label>
                <div className="p-2.5 bg-zinc-50 border border-zinc-200 rounded-md">
                  <Tag color="purple" className="font-mono text-xs">LOG_INGEST_CREATE</Tag>
                  <span className="text-xs text-zinc-500 block mt-1">
                    Ingest Application & Error logs only. Has no access to platform settings or user management.
                  </span>
                </div>
              </div>
            </div>

            <Form.Item
              name="description"
              label={<span className="font-medium text-zinc-700">Description</span>}
            >
              <Input.TextArea placeholder="Used by backend services to ingest development logs" rows={2} />
            </Form.Item>

            <Button
              type="primary"
              htmlType="submit"
              icon={<KeyOutlined />}
              loading={isGenerating}
              size="large"
              block
              className="bg-zinc-900 hover:bg-zinc-800 font-medium"
            >
              Generate Ingestion API Key
            </Button>
          </Form>
        </Card>
      ) : (
        <div className="space-y-6">
          <Alert
            type="warning"
            showIcon
            icon={<WarningOutlined />}
            message="Store Your API Key Securely"
            description="This secret API Key will ONLY be displayed once. Copy and save it safely in your application environment file (.env)."
          />

          <Card className="border-2 border-zinc-900 shadow-md rounded-lg p-2">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-zinc-200 pb-3">
                <div>
                  <h3 className="font-bold text-zinc-900 text-base">{generatedKey.key_name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <Tag color="blue" className="font-mono">{generatedKey.environment_code}</Tag>
                    <Tag color="default" className="font-mono">{productCode}</Tag>
                  </div>
                </div>

                <SafetyCertificateOutlined className="text-2xl text-emerald-600" />
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-700 block mb-1">Generated Secret API Key:</label>
                <div className="flex items-center gap-2">
                  <Input.Password
                    value={generatedKey.raw_key}
                    readOnly
                    size="large"
                    className="font-mono text-sm bg-zinc-50"
                  />
                  <Button
                    type="primary"
                    size="large"
                    icon={copiedKey ? <CheckOutlined /> : <CopyOutlined />}
                    onClick={() => handleCopy(generatedKey.raw_key, "key")}
                    className={copiedKey ? "bg-emerald-600 hover:bg-emerald-500" : "bg-zinc-900 hover:bg-zinc-800"}
                  >
                    {copiedKey ? "Copied" : "Copy Key"}
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-zinc-700">Environment (.env) Snippet:</label>
                    <Button type="link" size="small" icon={<CopyOutlined />} onClick={() => handleCopy(envSnippet, "env")}>
                      {copiedEnv ? "Copied" : "Copy .env"}
                    </Button>
                  </div>
                  <pre className="p-3 bg-zinc-900 text-zinc-100 font-mono text-xs rounded-md overflow-x-auto">
                    {envSnippet}
                  </pre>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-zinc-700">cURL Test Snippet:</label>
                    <Button type="link" size="small" icon={<CopyOutlined />} onClick={() => handleCopy(curlSnippet, "curl")}>
                      {copiedCurl ? "Copied" : "Copy cURL"}
                    </Button>
                  </div>
                  <pre className="p-3 bg-zinc-900 text-zinc-100 font-mono text-xs rounded-md overflow-x-auto max-h-32">
                    {curlSnippet}
                  </pre>
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
