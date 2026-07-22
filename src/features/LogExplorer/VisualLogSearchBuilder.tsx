import { useMemo, useState } from "react";
import {
  DndContext,
  PointerSensor,
  closestCenter,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import type { DragEndEvent } from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  AppstoreOutlined,
  BarsOutlined,
  DeleteOutlined,
  DragOutlined,
  PlusOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import {
  Alert,
  Button,
  Card,
  Empty,
  Input,
  InputNumber,
  Segmented,
  Select,
  Space,
  Table,
  Tag,
  Typography,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { useQuery } from "@tanstack/react-query";
import { PageTransition } from "@/components";
import { logSearchService } from "@/services/log-search.service";
import { productService } from "@/services/product.service";
import type {
  SearchModel,
  SearchOperator,
  SearchRecord,
  SearchRule,
} from "@/services/log-search.service";
import "@/styles/pages/visual-log-search.css";
import { SearchScopeControls } from "./SearchScopeControls";

type Field = Omit<SearchRule, "id" | "operator" | "value" | "enabled">;
const fields: Field[] = [
  { field: "payload.log_level.keyword", label: "Log Level", type: "keyword" },
  { field: "payload.message", label: "Message", type: "text" },
  { field: "payload.service.keyword", label: "Service", type: "keyword" },
  { field: "payload.status_code", label: "Status Code", type: "number" },
  {
    field: "payload.duration_ms",
    label: "Duration (ms)",
    type: "number",
  },
  { field: "payload.trace_id.keyword", label: "Trace ID", type: "keyword" },
];
const operators: Record<
  SearchRule["type"],
  { value: SearchOperator; label: string }[]
> = {
  text: [
    { value: "contains", label: "Contains" },
    { value: "eq", label: "Equals (=)" },
    { value: "exists", label: "Exists" },
    { value: "not_exists", label: "Not Exists" },
  ],
  keyword: [
    { value: "eq", label: "Equals (=)" },
    { value: "neq", label: "Not Equals (!=)" },
    { value: "contains", label: "Contains" },
    { value: "exists", label: "Exists" },
    { value: "not_exists", label: "Not Exists" },
  ],
  number: [
    { value: "eq", label: "Equals (=)" },
    { value: "gt", label: "Greater Than (>)" },
    { value: "gte", label: "Greater Than or Equal (>=)" },
    { value: "lt", label: "Less Than (<)" },
    { value: "lte", label: "Less Than or Equal (<=)" },
  ],
};

const createRule = (field: Field): SearchRule => ({
  id: crypto.randomUUID(),
  ...field,
  operator: operators[field.type][0].value,
  enabled: true,
});

function DraggableField({ field }: { field: Field }) {
  const { attributes, listeners, setNodeRef } = useDraggable({
    id: `field:${field.field}`,
    data: { kind: "field", field },
  });
  return (
    <button
      ref={setNodeRef}
      type="button"
      className="search-builder-tool"
      {...attributes}
      {...listeners}
    >
      <span>{field.label}</span>
      <Tag>{field.type}</Tag>
    </button>
  );
}

function SortableRule({
  rule,
  onChange,
  onDelete,
}: {
  rule: SearchRule;
  onChange: (rule: SearchRule) => void;
  onDelete: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: rule.id });
  const needsValue =
    rule.operator !== "exists" && rule.operator !== "not_exists";
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className="search-builder-rule"
    >
      <div className="search-builder-rule-title">
        <span {...attributes} {...listeners} className="search-builder-drag">
          <DragOutlined /> Drag to reorder
        </span>
        <Typography.Text strong>{rule.label}</Typography.Text>
        <span className="grow" />
        <Button
          type="text"
          danger
          aria-label="Delete condition"
          icon={<DeleteOutlined />}
          onClick={onDelete}
        />
      </div>
      <div className="search-builder-rule-controls">
        <Select
          value={rule.operator}
          options={operators[rule.type]}
          onChange={(operator) =>
            onChange({ ...rule, operator, value: undefined })
          }
        />
        {needsValue ? (
          rule.type === "number" ? (
            <InputNumber
              className="w-full"
              placeholder="Enter number"
              value={typeof rule.value === "number" ? rule.value : undefined}
              onChange={(value) =>
                onChange({ ...rule, value: value ?? undefined })
              }
            />
          ) : (
            <Input
              placeholder="Enter value"
              value={typeof rule.value === "string" ? rule.value : ""}
              onChange={(event) =>
                onChange({ ...rule, value: event.target.value })
              }
            />
          )
        ) : (
          <span className="search-builder-no-value">No value required</span>
        )}
      </div>
    </div>
  );
}

function AdvancedCanvas({
  rules,
  onChange,
  onDelete,
}: {
  rules: SearchRule[];
  onChange: (rule: SearchRule) => void;
  onDelete: (id: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: "canvas" });
  return (
    <div
      ref={setNodeRef}
      className={`search-builder-canvas ${isOver ? "is-over" : ""}`}
    >
      <SortableContext
        items={rules.map((rule) => rule.id)}
        strategy={verticalListSortingStrategy}
      >
        {rules.length ? (
          rules.map((rule) => (
            <SortableRule
              key={rule.id}
              rule={rule}
              onChange={onChange}
              onDelete={() => onDelete(rule.id)}
            />
          ))
        ) : (
          <Empty description="Drag fields from the left panel to build search rules" />
        )}
      </SortableContext>
    </div>
  );
}

export function VisualLogSearchBuilder() {
  const [mode, setMode] = useState<"simple" | "advanced">("simple");
  const [productId, setProductId] = useState<number>();
  const [timeRange, setTimeRange] = useState("24h");
  const [logic, setLogic] = useState<"AND" | "OR">("AND");
  const [rules, setRules] = useState<SearchRule[]>([]);
  const [selectedField, setSelectedField] = useState<Field>(fields[0]);
  const [selectedOperator, setSelectedOperator] = useState<SearchOperator>(
    operators.keyword[0].value,
  );
  const [selectedValue, setSelectedValue] = useState<
    string | number | undefined
  >();
  const [page, setPage] = useState(1);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );
  const productsQuery = useQuery({
    queryKey: ["products", "options"],
    queryFn: productService.listOptions,
  });
  const products = productsQuery.data ?? [];
  const selectedProductId = productId ?? products[0]?.id;

  const model = useMemo<SearchModel>(
    () => ({
      version: 1 as const,
      scope: { product_id: selectedProductId ?? 0 },
      time_range: {
        field: "@timestamp" as const,
        type: "relative" as const,
        value: timeRange,
      },
      root: {
        type: "group" as const,
        operator: logic,
        children: rules.map(({ field, type, operator, value, enabled }) => ({
          type: "condition" as const,
          field,
          data_type: type,
          operator,
          value,
          enabled,
        })),
      },
      page_size: 100,
    }),
    [logic, selectedProductId, rules, timeRange],
  );
  const logsQuery = useQuery({
    queryKey: ["logs", selectedProductId, page, model.root],
    queryFn: () => logSearchService.execute(model, page, 20),
    enabled: selectedProductId !== undefined,
    staleTime: 30_000,
    refetchInterval: 5_000,
    refetchIntervalInBackground: true,
  });
  const records = logsQuery.data?.records ?? [];
  const total = logsQuery.data?.total ?? 0;
  const addRule = (
    field = selectedField,
    operator = selectedOperator,
    value = selectedValue,
  ) => {
    setRules((current) => [
      ...current,
      { ...createRule(field), operator, value },
    ]);
    setSelectedValue(undefined);
  };
  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over) return;
    const data = active.data.current as
      | { kind?: string; field?: Field }
      | undefined;
    if (data?.kind === "field" && data.field) {
      addRule(data.field, operators[data.field.type][0].value);
      return;
    }
    const from = rules.findIndex((rule) => rule.id === active.id);
    const to = rules.findIndex((rule) => rule.id === over.id);
    if (from >= 0 && to >= 0 && from !== to)
      setRules((current) => arrayMove(current, from, to));
  };
  const columns: ColumnsType<SearchRecord> = [
    {
      title: "Timestamp",
      render: (_, row) => String(row["@timestamp"] ?? row.timestamp ?? "—"),
    },
    {
      title: "Level",
      render: (_, row) => (
        <Tag>{String(row.level ?? row.payload?.log_level ?? "—")}</Tag>
      ),
    },
    {
      title: "Service",
      render: (_, row) => String(row.service ?? row.payload?.service ?? "—"),
    },
    {
      title: "Message",
      render: (_, row) => String(row.message ?? row.payload?.message ?? "—"),
    },
  ];
  const needsValue =
    selectedOperator !== "exists" && selectedOperator !== "not_exists";

  return (
    <PageTransition>
      <main className="search-builder-page">
        <header className="search-builder-header">
          <div>
            <Typography.Title level={2}>Log Explorer</Typography.Title>
            {/* <Typography.Text type="secondary">
              Build search conditions and view log search results
            </Typography.Text> */}
          </div>
          <Button
            type="primary"
            size="large"
            icon={<SearchOutlined />}
            disabled={selectedProductId === undefined}
            loading={logsQuery.isFetching}
            onClick={() => {
              if (page === 1) void logsQuery.refetch();
              else setPage(1);
            }}
          >
            Search Logs
          </Button>
        </header>
        <Card
          className="search-builder-card"
          title="สร้างเงื่อนไขการค้นหา"
          extra={
            <Segmented
              value={mode}
              onChange={(value) => setMode(value as "simple" | "advanced")}
              options={[
                {
                  label: "Quick View",
                  value: "simple",
                  icon: <BarsOutlined />,
                },
                {
                  label: "Advanced",
                  value: "advanced",
                  icon: <AppstoreOutlined />,
                },
              ]}
            />
          }
        >
          <SearchScopeControls
            productId={selectedProductId}
            products={products}
            isLoadingProducts={productsQuery.isLoading}
            hasProductError={productsQuery.isError}
            timeRange={timeRange}
            logic={logic}
            onProductChange={(value) => {
              setProductId(value);
              setPage(1);
            }}
            onTimeRangeChange={setTimeRange}
            onLogicChange={setLogic}
          />
          {mode === "simple" ? (
            <div className="search-builder-simple">
              <Typography.Text strong>1. Select Field</Typography.Text>
              <div className="search-builder-field-grid">
                {fields.map((field) => (
                  <button
                    key={field.field}
                    type="button"
                    className={
                      selectedField.field === field.field ? "is-selected" : ""
                    }
                    onClick={() => {
                      setSelectedField(field);
                      setSelectedOperator(operators[field.type][0].value);
                      setSelectedValue(undefined);
                    }}
                  >
                    <strong>{field.label}</strong>
                    <span>{field.type}</span>
                  </button>
                ))}
              </div>
              <Typography.Text strong>2. Set Condition</Typography.Text>
              <div className="search-builder-simple-form">
                <Select
                  value={selectedOperator}
                  options={operators[selectedField.type]}
                  onChange={(value) => {
                    setSelectedOperator(value);
                    setSelectedValue(undefined);
                  }}
                />
                {needsValue ? (
                  selectedField.type === "number" ? (
                    <InputNumber
                      className="w-full"
                      placeholder="Enter number"
                      value={
                        typeof selectedValue === "number"
                          ? selectedValue
                          : undefined
                      }
                      onChange={(value) => setSelectedValue(value ?? undefined)}
                    />
                  ) : (
                    <Input
                      placeholder="Enter value"
                      value={
                        typeof selectedValue === "string" ? selectedValue : ""
                      }
                      onChange={(event) => setSelectedValue(event.target.value)}
                    />
                  )
                ) : (
                  <span className="search-builder-no-value">
                    No value required
                  </span>
                )}
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={() => addRule()}
                >
                  Add Condition
                </Button>
              </div>
            </div>
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <div className="search-builder-advanced">
                <aside>
                  <Typography.Text strong>Available Fields</Typography.Text>
                  {fields.map((field) => (
                    <DraggableField key={field.field} field={field} />
                  ))}
                </aside>
                <AdvancedCanvas
                  rules={rules}
                  onChange={(rule) =>
                    setRules((current) =>
                      current.map((item) =>
                        item.id === rule.id ? rule : item,
                      ),
                    )
                  }
                  onDelete={(id) =>
                    setRules((current) =>
                      current.filter((rule) => rule.id !== id),
                    )
                  }
                />
              </div>
            </DndContext>
          )}
          <div className="search-builder-rules">
            {mode === "simple" &&
              rules.map((rule) => (
                <SortableRule
                  key={rule.id}
                  rule={rule}
                  onChange={(next) =>
                    setRules((current) =>
                      current.map((item) =>
                        item.id === next.id ? next : item,
                      ),
                    )
                  }
                  onDelete={() =>
                    setRules((current) =>
                      current.filter((item) => item.id !== rule.id),
                    )
                  }
                />
              ))}
          </div>
        </Card>
        <Card
          className="search-builder-results"
          title={
            <Space>
              Search Results <Tag>{total.toLocaleString()}</Tag>
            </Space>
          }
        >
          {logsQuery.isError && (
            <Alert
              type="error"
              showIcon
              message="Search failed"
              className="mb-4"
            />
          )}
          <Table
            rowKey={(row) =>
              String(row.id ?? row.log_id ?? JSON.stringify(row))
            }
            columns={columns}
            dataSource={records}
            loading={logsQuery.isFetching}
            scroll={{ x: 700 }}
            pagination={{
              current: page,
              pageSize: 20,
              total,
              showSizeChanger: false,
              onChange: (nextPage) => setPage(nextPage),
            }}
            locale={{
              emptyText: (
                <Empty
                  description={
                    rules.length
                      ? "Click 'Search Logs' to view results"
                      : "Add search conditions to start"
                  }
                />
              ),
            }}
          />
        </Card>
      </main>
    </PageTransition>
  );
}
