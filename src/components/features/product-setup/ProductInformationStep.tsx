import { useQuery } from "@tanstack/react-query";
import { Form, Input, Switch, Select, Alert, Card, Tag } from "antd";
import {
  CheckCircleOutlined,
  InfoCircleOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { toCode } from "@/features/product-setup/utils/hierarchyValidator";
import { userService } from "@/services/user.service";
import type { User } from "@/types";

interface ProductInformationValues {
  product_name: string;
  product_code: string;
  description: string;
  owner_id?: number;
  is_active: boolean;
}

interface ProductInformationStepProps {
  initialValues: {
    product_name: string;
    product_code: string;
    description: string;
    owner_id?: number;
    is_active: boolean;
  };
  onChange: (values: {
    product_name: string;
    product_code: string;
    description: string;
    owner_id?: number;
    is_active: boolean;
  }) => void;
  isCreated?: boolean;
  navigation?: React.ReactNode;
}

export function ProductInformationStep({
  initialValues,
  onChange,
  isCreated = false,
  navigation,
}: ProductInformationStepProps) {
  const [form] = Form.useForm<ProductInformationValues>();
  const usersQuery = useQuery({
    queryKey: ["users", "product-owner-options"],
    queryFn: () => userService.getUsers({ page: 1, pageSize: 50 }),
    staleTime: 30_000,
  });
  const users: User[] = usersQuery.data?.data ?? [];
  const loadingUsers = usersQuery.isLoading;

  const handleValuesChange = (
    _changedValues: Partial<ProductInformationValues>,
    allValues: ProductInformationValues,
  ) => {
    onChange({
      product_name: allValues.product_name || "",
      product_code: allValues.product_code || "",
      description: allValues.description || "",
      owner_id: allValues.owner_id,
      is_active: allValues.is_active ?? true,
    });
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    {
      const generated = toCode(val);
      form.setFieldsValue({ product_code: generated });
      onChange({
        ...form.getFieldsValue(),
        product_name: val,
        product_code: generated,
      });
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-bold text-zinc-900">
          Step 1: Product Information
        </h2>
        <p className="text-sm text-zinc-500 mt-1">
          Enter basic details to create your Product. Default Development (DEV)
          and Production (PROD) environments will be generated automatically.
        </p>
      </div>

      {isCreated && (
        <Alert
          type="success"
          showIcon
          icon={<CheckCircleOutlined />}
          message="Product Created Successfully"
          description={
            <div>
              <p className="text-sm text-zinc-700 font-medium">
                Default environments initialized:
              </p>
              <div className="flex items-center gap-2 mt-1.5">
                <Tag color="blue" className="font-mono">
                  DEV (Development)
                </Tag>
                <Tag color="green" className="font-mono">
                  PROD (Production)
                </Tag>
              </div>
            </div>
          }
        />
      )}

      <Card className="border-zinc-200 shadow-sm rounded-lg">
        <Form
          form={form}
          layout="vertical"
          initialValues={{
            product_name: initialValues.product_name,
            product_code: initialValues.product_code,
            description: initialValues.description,
            owner_id: initialValues.owner_id,
            is_active: initialValues.is_active ?? true,
          }}
          onValuesChange={handleValuesChange}
          requiredMark={false}
        >
          <div className="w-full">
            <Form.Item
              name="product_name"
              label={
                <span className="font-medium text-zinc-700">
                  Product Name <span className="text-red-500">*</span>
                </span>
              }
              rules={[{ required: true, message: "Please enter product name" }]}
            >
              <Input
                placeholder="Enter product name"
                onChange={handleNameChange}
                size="large"
                className="rounded-md"
              />
            </Form.Item>

            {/* <Form.Item
              name="product_code"
              label={
                <div className="flex items-center justify-between w-full">
                  <span className="font-medium text-zinc-700">
                    Product Code <span className="text-red-500">*</span>
                  </span>
                  <span className="text-xs text-zinc-400 font-normal">
                    Auto-generated
                  </span>
                </div>
              }
              rules={[
                { required: true, message: "Please enter product code" },
                {
                  pattern: /^[A-Z0-9_]+$/,
                  message:
                    "Code must contain uppercase letters, numbers, and underscores",
                },
              ]}
            >
              <Input
                placeholder="Auto generated code"
                disabled
                size="large"
                className="font-mono uppercase rounded-md"
              />
            </Form.Item> */}
          </div>

          <Form.Item
            name="description"
            label={
              <span className="font-medium text-zinc-700">Description</span>
            }
          >
            <Input.TextArea
              placeholder="Workforce management platform for employee schedules and attendance"
              rows={3}
              className="rounded-md"
            />
          </Form.Item>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Form.Item
              name="owner_id"
              label={
                <span className="font-medium text-zinc-700">Product Owner</span>
              }
            >
              <Select
                placeholder="Select product owner"
                size="large"
                loading={loadingUsers}
                allowClear
                options={users.map((u) => ({
                  value: Number(u.id) || u.id,
                  label: (
                    <span className="flex items-center gap-2">
                      <UserOutlined className="text-zinc-400" />
                      <span>{u.fullName || u.username}</span>
                      {u.email && (
                        <span className="text-xs text-zinc-400">
                          ({u.email})
                        </span>
                      )}
                    </span>
                  ),
                }))}
              />
            </Form.Item>

            <Form.Item
              name="is_active"
              label={<span className="font-medium text-zinc-700">Status</span>}
              valuePropName="checked"
            >
              <div className="flex items-center gap-3 pt-1">
                <Switch defaultChecked />
                <span className="text-sm font-medium text-zinc-700">
                  Active (Ready for logging)
                </span>
              </div>
            </Form.Item>
          </div>

          <div className="p-3.5 bg-zinc-50 rounded-lg border border-zinc-200/80 text-xs text-zinc-600 flex items-start gap-2 mt-2">
            <InfoCircleOutlined className="text-zinc-400 mt-0.5" />
            <div>
              <span className="font-semibold text-zinc-800">
                Default Environments:{" "}
              </span>
              OmniLogs will automatically attach{" "}
              <code className="font-mono bg-zinc-200 px-1 py-0.5 rounded text-zinc-900">
                DEV
              </code>{" "}
              and{" "}
              <code className="font-mono bg-zinc-200 px-1 py-0.5 rounded text-zinc-900">
                PROD
              </code>{" "}
              environments to this product upon creation.
            </div>
          </div>
        </Form>
        {navigation}
      </Card>
    </div>
  );
}
