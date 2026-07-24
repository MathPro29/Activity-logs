import { Button, Descriptions, Drawer, Empty, Space, Tag } from "antd";
import type { ProductOption } from "@/services/product.service";
import type {
  GeneratedApiKey,
  ProductEnvironment,
} from "@/features/logs-connections/types/apiKey.types";
import { ProductAccessPanel } from "./ProductAccessPanel";

const demoLogs = [
  {
    id: "demo-1",
    time: "14:23:16",
    level: "WARN",
    project: "ซีรีน ราชพฤกษ์ แจ้งวัฒนะ",
    category: "maintenance",
    subFeature: "แจ้งซ่อม",
    message: "ลูกบ้านแจ้งซ่อมระบบประตูปิดสวนกลาง - ซีรีน ราชพฤกษ์ แจ้งวัฒนะ",
    detail: "issue_type: GATE_DOOR · priority: MEDIUM",
  },
  {
    id: "demo-2",
    time: "14:23:19",
    level: "INFO",
    project: "ซิตี้เซนส์ ศาลายา",
    category: "facility",
    subFeature: "ประวัติการจอง",
    message: "จองใช้บริการสนามเทนนิส สำเร็จ (เวลา 18:00 - 19:00 น.) - ซิตี้เซนส์ ศาลายา",
    detail: "facility_name: สนามเทนนิส · booking_status: CONFIRMED",
  },
  {
    id: "demo-3",
    time: "14:23:25",
    level: "INFO",
    project: "ซิตี้เซนส์ ศาลายา",
    category: "security",
    subFeature: "ผู้มาติดต่อ",
    message: "สแกน QR Code สำหรับผู้มาติดต่อ ผ่านป้อม รปภ. - ซิตี้เซนส์ ศาลายา",
    detail: "license_plate: 3กข-4921 · entry_gate: GATE_01",
  },
] as const;
interface ProductDetailsDrawerProps {
  open: boolean;
  product?: ProductOption;
  canManage: boolean;
  onClose: () => void;
  onAfterOpenChange: (open: boolean) => void;
  onContinueSetup: (product: ProductOption) => void;
  onGenerated: (
    value: GeneratedApiKey,
    environment?: ProductEnvironment,
  ) => void;
}

export function ProductDetailsDrawer(props: ProductDetailsDrawerProps) {
  const product = props.product;
  return (
    <Drawer
      open={props.open}
      title="Product details"
      width={520}
      onClose={props.onClose}
      afterOpenChange={props.onAfterOpenChange}
      extra={
        product && props.canManage ? (
          <Button type="primary" onClick={() => props.onContinueSetup(product)}>
            Manage setup
          </Button>
        ) : undefined
      }
    >
      {product && (
        <>
          <Descriptions
            column={1}
            items={[
              { key: "name", label: "Product", children: product.name },
              {
                key: "code",
                label: "Code",
                children: <code>{product.product_code || "?"}</code>,
              },
              {
                key: "description",
                label: "Description",
                children: product.description || "?",
              },
              {
                key: "setup",
                label: "Setup status",
                children: product.setup_status || "DRAFT",
              },
              {
                key: "status",
                label: "Status",
                children: product.is_active === false ? "Inactive" : "Active",
              },
            ]}
          />
          <section className="mt-6">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h3 className="mb-0">Recent logs</h3>
                <span className="text-xs text-zinc-500">Demo data from the connected product hierarchy</span>
              </div>
              <Tag color="blue">Live preview</Tag>
            </div>
            <div className="space-y-2">
              {demoLogs.map((log) => (
                <article key={log.id} className="rounded-lg border border-zinc-200 bg-zinc-50 p-3">
                  <div className="flex items-center gap-2 text-xs">
                    <Tag color={log.level === "WARN" ? "warning" : "success"}>{log.level}</Tag>
                    <span className="font-mono text-zinc-500">{log.time}</span>
                    <span className="ml-auto text-zinc-500">{log.project}</span>
                  </div>
                  <p className="my-2 text-sm font-medium text-zinc-900">{log.message}</p>
                  <div className="text-xs text-zinc-500">
                    <span>{log.category}</span>
                    <span className="mx-1">›</span>
                    <span>{log.subFeature}</span>
                    <span className="mx-2">·</span>
                    <span>{log.detail}</span>
                  </div>
                </article>
              ))}
            </div>
          </section>          <h3>Environments</h3>
          {product.product_environments?.length ? (
            <Space wrap>
              {product.product_environments.map((environment) => (
                <Tag
                  key={environment.environment_id}
                  color={environment.is_active === false ? "default" : "blue"}
                >
                  {environment.environment_name} ({environment.environment_code})
                </Tag>
              ))}
            </Space>
          ) : (
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description="No environments configured"
            />
          )}
          <ProductAccessPanel
            product={product}
            canManage={props.canManage}
            onGenerated={props.onGenerated}
          />
        </>
      )}
    </Drawer>
  );
}
