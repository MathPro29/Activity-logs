import { useMemo, useState } from "react";
import {
  Form,
  Input,
  Select,
  Button,
  Card,
  Tag,
  Alert,
  Popconfirm,
  message,
} from "antd";
import {
  DeleteOutlined,
  KeyOutlined,
  CopyOutlined,
  WarningOutlined,
  CheckOutlined,
  SafetyCertificateOutlined,
} from "@ant-design/icons";
import type {
  ExistingApiKeyInfo,
  GeneratedApiKeyInfo,
  FeatureNode,
  EnvironmentInfo,
  ProjectInfo,
} from "@/types/productSetup.types";
import { getSetupErrorMessage } from "@/utils/product-setup/setupError";

interface ApiKeyFormValues {
  key_name: string;
  environment_code: string;
  expiration: string;
  description?: string;
  default_project_id?: number;
  default_category_id?: number;
}

interface ApiKeyStepProps {
  productName: string;
  productCode: string;
  generatedKey: GeneratedApiKeyInfo | null;
  existingApiKeys: ExistingApiKeyInfo[];
  onDeleteExistingApiKey: (keyId: number) => Promise<void>;
  projects: ProjectInfo[];
  features: FeatureNode[];
  environments: EnvironmentInfo[];
  onGenerate: (values: ApiKeyFormValues) => Promise<void>;
  isGenerating?: boolean;
}

export function ApiKeyStep({
  productName,
  productCode,
  generatedKey,
  existingApiKeys,
  onDeleteExistingApiKey,
  onGenerate,
  projects,
  features,
  environments,
  isGenerating = false,
}: ApiKeyStepProps) {
  const [form] = Form.useForm<ApiKeyFormValues>();
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedEnv, setCopiedEnv] = useState(false);
  const [copiedCurl, setCopiedCurl] = useState(false);
  const defaultProjectId = Form.useWatch("default_project_id", form);
  const availableFeatures = features.filter(
    (feature) =>
      Number(feature.project_id) === defaultProjectId && feature.category_id,
  );
  const availableFeatureOptions = useMemo(() => {
    const list = availableFeatures;
    if (list.length === 0) return [];

    const categories = list.filter((item) => !item.parent_id);
    const subMap = new Map<string, typeof list>();

    list.forEach((item) => {
      if (item.parent_id) {
        const parentId = String(item.parent_id);
        if (!subMap.has(parentId)) subMap.set(parentId, []);
        subMap.get(parentId)!.push(item);
      }
    });

    const groups: Array<{
      label: string;
      options: Array<{ value: number; label: string }>;
    }> = [];

    categories.forEach((cat) => {
      const subs = subMap.get(String(cat.category_id ?? cat.id)) ?? [];
      if (cat.category_id) {
        groups.push({
          label: `${cat.category_name} (#${cat.category_id})`,
          options: [
            {
              value: cat.category_id,
              label: `${cat.category_name} (Category Main)`,
            },
            ...subs
              .filter(
                (sub): sub is typeof sub & { category_id: number } =>
                  Boolean(sub.category_id),
              )
              .map((sub) => ({
                value: sub.category_id,
                label: `${sub.category_name} (#${sub.category_id})`,
              })),
          ],
        });
      }
    });

    subMap.forEach((subs, parentId) => {
      if (
        !categories.some((c) => String(c.category_id ?? c.id) === parentId)
      ) {
        groups.push({
          label: `Category #${parentId}`,
          options: subs
            .filter(
              (sub): sub is typeof sub & { category_id: number } =>
                Boolean(sub.category_id),
            )
            .map((sub) => ({
              value: sub.category_id,
              label: `${sub.category_name} (#${sub.category_id})`,
            })),
        });
      }
    });

    return groups;
  }, [availableFeatures]);
  const [copiedConnection, setCopiedConnection] = useState(false);
  const defaultEnvironment =
    environments.find((environment) => environment.is_default) ??
    environments[0];

  const handleSubmit = async (values: ApiKeyFormValues) => {
    try {
      await onGenerate(values);
      message.success("API Key generated successfully");
    } catch (error: unknown) {
      message.error(getSetupErrorMessage(error, "Failed to generate API Key"));
    }
  };

  const handleCopy = (
    text: string,
    type: "key" | "env" | "curl" | "connection",
  ) => {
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
    } else {
      setCopiedConnection(true);
      setTimeout(() => setCopiedConnection(false), 2000);
    }
    message.success("Copied to clipboard!");
  };

  const baseUrl =
    import.meta.env.VITE_INGEST_BASE_URL || "http://localhost:2910";
  const connectionSlug =
    productCode
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "product";
  const queueKey = `${connectionSlug}-web-logs`;
  const serviceName = `${connectionSlug}-web`;
  const envSnippet = `OMNILOGS_BASE_URL=${baseUrl}
OMNILOGS_API_KEY=${generatedKey?.raw_key || "YOUR_API_KEY"}
OMNILOGS_PRODUCT_CODE=${productCode}
OMNILOGS_ENVIRONMENT_CODE=${generatedKey?.environment_code || defaultEnvironment?.environment_code || "YOUR_ENVIRONMENT_CODE"}
OMNILOGS_QUEUE_KEY=${queueKey}
OMNILOGS_SERVICE=${serviceName}
# Omnilogs จะ map Project / Feature จาก service, request_path และ request_method
# ไม่ต้องกำหนด OMNILOGS_ROUTE_KEY หรือ OMNILOGS_EVENT_NAME แบบตายตัว`;

  const curlSnippet = `curl --request POST \\
  --url ${baseUrl}/api/v1/ingest/logs \\
  --header "X-API-Key: ${generatedKey?.raw_key || "YOUR_API_KEY"}" \\
  --header "Content-Type: application/json" \\
  --data '{
    "queue_key": "${queueKey}",
    "source_type": "SERVICE",
    "source_platform": "HTTP",
    "logs": [{
      "sequence_no": 1,
      "source_type": "SERVICE",
      "source_platform": "HTTP",
      "data": {
        "timestamp": "${new Date().toISOString()}",
        "level": "INFO",
        "service": "${serviceName}",
        "request_path": "/health",
        "request_method": "GET",
        "message": "Omnilogs connection test"
      }
    }]
  }'`;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-bold text-zinc-900">
          Step 5: Generate API Key
        </h2>
        <p className="text-sm text-zinc-500 mt-1">
          Create an Ingestion API Key to send logs for{" "}
          <strong className="text-zinc-900">{productName}</strong>. Development
          (DEV) is selected by default for initial setup.
        </p>
      </div>

      {!generatedKey ? (
        <>
          {existingApiKeys.length > 0 && (
            <Alert
              type="info"
              showIcon
              className="mb-4"
              message={
                "Found " +
                existingApiKeys.length +
                " existing API key" +
                (existingApiKeys.length > 1 ? "s" : "")
              }
              description="Existing key secrets are hidden and cannot be recovered. You can use the masked key details below or generate a new key for a fresh source connection."
            />
          )}
          {existingApiKeys.length > 0 && (
            <Card className="mb-6 border-zinc-200 shadow-sm rounded-lg">
              <div className="space-y-3">
                <h3 className="font-semibold text-zinc-900">
                  Existing API keys
                </h3>
                {existingApiKeys.map((key) => (
                  <div
                    key={key.key_id}
                    className="flex items-center justify-between gap-3 rounded-md border border-zinc-200 bg-zinc-50 px-3 py-2"
                  >
                    <div className="min-w-0">
                      <div className="font-medium text-zinc-800 truncate">
                        {key.key_name}
                      </div>
                      <code className="text-xs text-zinc-500">
                        {key.key_prefix}••••••••
                      </code>
                    </div>
                    <Tag color={key.is_active ? "success" : "default"}>
                      {key.is_active ? "Active" : "Inactive"}
                    </Tag>
                    <Popconfirm
                      title="Delete this API key?"
                      description="This key will be revoked and can no longer be used."
                      okText="Delete"
                      cancelText="Cancel"
                      okButtonProps={{ danger: true }}
                      onConfirm={() => onDeleteExistingApiKey(key.key_id)}
                    >
                      <Button
                        type="text"
                        danger
                        size="small"
                        icon={<DeleteOutlined />}
                        aria-label={"Delete " + key.key_name}
                      >
                        Delete
                      </Button>
                    </Popconfirm>
                  </div>
                ))}
              </div>
            </Card>
          )}
          <Card className="border-zinc-200 shadow-sm rounded-lg">
            <Form
              form={form}
              layout="vertical"
              initialValues={{
                key_name: `${productName} Development Key`,
                environment_code: defaultEnvironment?.environment_code,
                expiration: "365d",
                description: "Initial API Key created during Product Setup",
              }}
              onFinish={handleSubmit}
              requiredMark={false}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Form.Item
                  name="key_name"
                  label={
                    <span className="font-medium text-zinc-700">
                      API Key Name *
                    </span>
                  }
                  rules={[
                    { required: true, message: "Please enter API Key name" },
                  ]}
                >
                  <Input
                    placeholder="e.g. Daywork Development Key"
                    size="large"
                  />
                </Form.Item>

                <Form.Item
                  name="environment_code"
                  label={
                    <span className="font-medium text-zinc-700">
                      Environment *
                    </span>
                  }
                  rules={[
                    { required: true, message: "Please select environment" },
                  ]}
                >
                  <Select
                    size="large"
                    options={environments.map((environment) => ({
                      value: environment.environment_code,
                      label:
                        environment.environment_code +
                        " - " +
                        environment.environment_name,
                    }))}
                  />
                </Form.Item>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Form.Item
                  name="default_project_id"
                  label={
                    <span className="font-medium text-zinc-700">
                      Default Project
                    </span>
                  }
                  extra="Classifies every log sent by this key."
                >
                  <Select
                    allowClear
                    size="large"
                    placeholder="Product-level logs"
                    onChange={() =>
                      form.setFieldValue("default_category_id", undefined)
                    }
                    options={projects
                      .filter((project) => project.project_id)
                      .map((project) => ({
                        value: project.project_id,
                        label: `${project.project_name} (Project ID: ${project.project_id})`,
                      }))}
                  />
                </Form.Item>
                <Form.Item
                  name="default_category_id"
                  label={
                    <span className="font-medium text-zinc-700">
                      Default Feature
                    </span>
                  }
                  extra="Optional; leave blank to classify at Project level."
                >
                  <Select
                    allowClear
                    disabled={!defaultProjectId}
                    size="large"
                    placeholder={
                      defaultProjectId
                        ? "Select a feature"
                        : "Select a project first"
                    }
                    options={availableFeatureOptions}
                  />
                </Form.Item>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Form.Item
                  name="expiration"
                  label={
                    <span className="font-medium text-zinc-700">
                      Expiration
                    </span>
                  }
                >
                  <Select size="large">
                    <Select.Option value="30d">30 Days</Select.Option>
                    <Select.Option value="90d">90 Days</Select.Option>
                    <Select.Option value="365d">1 Year (Default)</Select.Option>
                    <Select.Option value="never">Never Expires</Select.Option>
                  </Select>
                </Form.Item>

                <div>
                  <label className="font-medium text-zinc-700 block mb-2">
                    Default Scope / Permission
                  </label>
                  <div className="p-2.5 bg-zinc-50 border border-zinc-200 rounded-md">
                    <Tag
                      color="default"
                      className="font-mono text-xs bg-[#F6F6F6] text-[#1F8457] border-[#D9CAB3]"
                    >
                      LOG_INGEST_CREATE
                    </Tag>
                    <span className="text-xs text-zinc-500 block mt-1">
                      Ingest Application & Error logs only. Has no access to
                      platform settings or user management.
                    </span>
                  </div>
                </div>
              </div>

              <Form.Item
                name="description"
                label={
                  <span className="font-medium text-zinc-700">Description</span>
                }
              >
                <Input.TextArea
                  placeholder="Used by backend services to ingest development logs"
                  rows={2}
                />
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
        </>
      ) : (
        <>
          <Form form={form} style={{ display: "none" }} />
          <div className="space-y-6">
            <Alert
              type="warning"
              showIcon
              icon={<WarningOutlined />}
              message="Store Your API Key Securely"
              description="This secret API Key will ONLY be displayed once. Copy and save it safely in your application environment file (.env)."
            />

            <Card
              title="Connection preset"
              className="border-zinc-200 shadow-sm rounded-lg"
            >
              <p className="text-xs text-zinc-500 mb-3">
                Use these values in testproduct or your application so routing
                and Log Explorer filters stay consistent.
              </p>
              <pre className="p-3 bg-zinc-900 text-zinc-100 font-mono text-xs rounded-md overflow-x-auto">{`QUEUE_KEY=${queueKey}
SERVICE=${serviceName}
ROUTING_FIELDS=service,request_path,request_method`}</pre>
              <Button
                type="link"
                size="small"
                icon={copiedConnection ? <CheckOutlined /> : <CopyOutlined />}
                onClick={() =>
                  handleCopy(
                    `QUEUE_KEY=${queueKey}
SERVICE=${serviceName}
ROUTING_FIELDS=service,request_path,request_method`,
                    "connection",
                  )
                }
              >
                {copiedConnection ? "Copied" : "Copy connection values"}
              </Button>
            </Card>

            <Card className="border-2 border-zinc-900 shadow-md rounded-lg p-2">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-zinc-200 pb-3">
                  <div>
                    <h3 className="font-bold text-zinc-900 text-base">
                      {generatedKey.key_name}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <Tag color="blue" className="font-mono">
                        {generatedKey.environment_code}
                      </Tag>
                      <Tag color="default" className="font-mono">
                        {productCode}
                      </Tag>
                    </div>
                  </div>

                  <SafetyCertificateOutlined className="text-2xl text-emerald-600" />
                </div>

                <div>
                  <label className="text-xs font-semibold text-zinc-700 block mb-1">
                    Generated Secret API Key:
                  </label>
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
                      className={
                        copiedKey
                          ? "bg-emerald-600 hover:bg-emerald-500"
                          : "bg-zinc-900 hover:bg-zinc-800"
                      }
                    >
                      {copiedKey ? "Copied" : "Copy Key"}
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-semibold text-zinc-700">
                        Environment (.env) Snippet:
                      </label>
                      <Button
                        type="link"
                        size="small"
                        icon={<CopyOutlined />}
                        onClick={() => handleCopy(envSnippet, "env")}
                      >
                        {copiedEnv ? "Copied" : "Copy .env"}
                      </Button>
                    </div>
                    <pre className="p-3 bg-zinc-900 text-zinc-100 font-mono text-xs rounded-md overflow-x-auto">
                      {envSnippet}
                    </pre>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-semibold text-zinc-700">
                        cURL Test Snippet:
                      </label>
                      <Button
                        type="link"
                        size="small"
                        icon={<CopyOutlined />}
                        onClick={() => handleCopy(curlSnippet, "curl")}
                      >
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
        </>
      )}
    </div>
  );
}
