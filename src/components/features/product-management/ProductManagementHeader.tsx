import { Button, Tag } from "antd";
import { PlusOutlined } from "@ant-design/icons";

interface ProductManagementHeaderProps {
  roleLabel: string;
  canCreate: boolean;
  onCreate: () => void;
}

export function ProductManagementHeader(props: ProductManagementHeaderProps) {
  return (
    <header className="product-management-header">
      <div>
        <div className="product-scope-badge">
          <span>Product management</span>
          <Tag>{props.roleLabel}</Tag>
        </div>
        <h1>Products</h1>
      </div>
      {props.canCreate && (
        <Button type="primary" icon={<PlusOutlined />} onClick={props.onCreate}>
          Create product
        </Button>
      )}
    </header>
  );
}
