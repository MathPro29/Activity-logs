import { Alert, Button, Empty, Input, Table, Tag } from "antd";
import {
  EyeOutlined,
  ReloadOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import type { ProductOption } from "@/services/product.service";

interface ProductManagementTableProps {
  products: ProductOption[];
  search: string;
  isLoading: boolean;
  isFetching: boolean;
  isError: boolean;
  isPlatformAdmin: boolean;
  onSearchChange: (value: string) => void;
  onRefresh: () => void;
  onOpen: (product: ProductOption) => void;
}

export function ProductManagementTable(props: ProductManagementTableProps) {
  return (
    <section className="product-management-card">
      <div className="product-management-toolbar">
        <Input
          aria-label="Search products"
          prefix={<SearchOutlined />}
          value={props.search}
          onChange={(event) => props.onSearchChange(event.target.value)}
          placeholder="Search name or product code"
          allowClear
        />
        <Button
          icon={<ReloadOutlined spin={props.isFetching} />}
          onClick={props.onRefresh}
        >
          Refresh
        </Button>
      </div>
      {props.isError && (
        <Alert
          type="error"
          showIcon
          message="Could not load products"
          description="Your session may not have an active product scope, or the service is unavailable."
          action={<Button onClick={props.onRefresh}>Try again</Button>}
        />
      )}
      <Table<ProductOption>
        rowKey="id"
        loading={props.isLoading}
        dataSource={props.products}
        scroll={{ x: 760 }}
        pagination={{ pageSize: 12, showSizeChanger: false }}
        locale={{
          emptyText: (
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={
                props.search
                  ? "No products match this search"
                  : "No products are available in this scope"
              }
            />
          ),
        }}
        columns={[
          {
            title: "Product",
            dataIndex: "name",
            render: (name, record) => (
              <button
                className="product-name-button"
                onClick={() => props.onOpen(record)}
              >
                <strong>{name}</strong>
                <span>{record.description || "No description"}</span>
              </button>
            ),
          },
          {
            title: "Code",
            dataIndex: "product_code",
            width: 150,
            render: (value) => <code>{value || "?"}</code>,
          },
          {
            title: "Environments",
            dataIndex: "product_environments",
            width: 140,
            render: (value: ProductOption["product_environments"]) =>
              value?.length ?? 0,
          },
          {
            title: "Access",
            dataIndex: "membership_role",
            width: 120,
            render: (value, record) => (
              <Tag
                color={
                  record.is_owner || props.isPlatformAdmin ? "gold" : "blue"
                }
              >
                {record.is_owner || props.isPlatformAdmin
                  ? "Owner"
                  : value || "Member"}
              </Tag>
            ),
          },
          {
            title: "Setup",
            dataIndex: "setup_status",
            width: 150,
            render: (value) => (
              <Tag color={value === "ACTIVE" ? "success" : "default"}>
                {value || "DRAFT"}
              </Tag>
            ),
          },
          {
            title: "Status",
            dataIndex: "is_active",
            width: 110,
            render: (value) => (
              <Tag color={value === false ? "default" : "success"}>
                {value === false ? "Inactive" : "Active"}
              </Tag>
            ),
          },
          {
            title: "",
            key: "actions",
            width: 72,
            render: (_, record) => (
              <Button
                type="text"
                icon={<EyeOutlined />}
                aria-label={`View ${record.name}`}
                onClick={() => props.onOpen(record)}
              />
            ),
          },
        ]}
      />
    </section>
  );
}
