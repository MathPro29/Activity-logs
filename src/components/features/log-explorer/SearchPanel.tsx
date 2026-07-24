import {
  Button,
  Divider,
  Input,
  InputNumber,
  Select,
  Tag,
  Tooltip,
} from "antd";
import {
  ClearOutlined,
  FilterOutlined,
  InfoCircleOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import type {
  ProductEnvironmentOption,
  ProductFeatureOption,
  ProductOption,
  ProductProjectOption,
} from "@/services/product.service";
import type { SearchRule } from "@/services/log-search.service";

interface SearchPanelProps {
  query: string;
  productId?: number;
  projectId?: number;
  environmentId?: number;
  categoryId?: number;
  subFeatureId?: number;
  products: ProductOption[];
  projects?: ProductProjectOption[];
  environments?: ProductEnvironmentOption[];
  categories?: ProductFeatureOption[];
  subFeatures?: ProductFeatureOption[];
  timeRange: string;
  rules: SearchRule[];
  loading: boolean;
  dirty: boolean;
  onQueryChange: (value: string) => void;
  onProductChange: (value: number) => void;
  onProjectChange: (value?: number) => void;
  onEnvironmentChange: (value?: number) => void;
  onCategoryChange: (value?: number) => void;
  onSubFeatureChange: (value?: number) => void;
  onTimeRangeChange: (value: string) => void;
  onRulesChange: (rules: SearchRule[]) => void;
  onSearch: () => void;
  onClear: () => void;
}

const levelOptions = [
  "TRACE",
  "DEBUG",
  "INFO",
  "NOTICE",
  "WARN",
  "WARNING",
  "ERROR",
  "CRITICAL",
  "PANIC",
  "FATAL",
];
const getRule = (rules: SearchRule[], field: string) =>
  rules.find((rule) => rule.field === field);

export function SearchPanel(props: SearchPanelProps) {
  const levelRule = props.rules.find((rule) =>
    rule.field.includes("log_level"),
  );
  const statusRule = getRule(props.rules, "payload.status_code");
  const sourceRule = getRule(props.rules, "source_id");
  const project = props.projects?.find(
    (item) => item.project_id === props.projectId,
  );
  const environment = props.environments?.find(
    (item) => item.environment_id === props.environmentId,
  );
  const category = props.categories?.find(
    (item) => item.category_id === props.categoryId,
  );
  const subFeature = props.subFeatures?.find(
    (item) => item.category_id === props.subFeatureId,
  );

  const setRule = (
    field: string,
    label: string,
    type: SearchRule["type"],
    value?: string | number | null,
  ) => {
    const rest = props.rules.filter((rule) => rule.field !== field);
    const normalized = typeof value === "string" ? value.trim() : value;
    if (normalized === undefined || normalized === null || normalized === "") {
      props.onRulesChange(rest);
      return;
    }
    props.onRulesChange([
      ...rest,
      {
        id: `${field}-${String(normalized)}`,
        field,
        label,
        type,
        operator: "eq",
        value: normalized,
        enabled: true,
      },
    ]);
  };

  const activeFilters = [
    props.query.trim()
      ? {
          key: "query",
          label: `Search: ${props.query.trim()}`,
          remove: () => props.onQueryChange(""),
        }
      : undefined,
    props.projectId
      ? {
          key: "project",
          label: `Project: ${project?.project_name ?? props.projectId}`,
          remove: () => props.onProjectChange(undefined),
        }
      : undefined,
    props.categoryId
      ? {
          key: "category",
          label: `Category: ${category?.category_name ?? props.categoryId}`,
          remove: () => props.onCategoryChange(undefined),
        }
      : undefined,
    props.subFeatureId
      ? {
          key: "subFeature",
          label: `Sub feature: ${subFeature?.category_name ?? props.subFeatureId}`,
          remove: () => props.onSubFeatureChange(undefined),
        }
      : undefined,
    props.environmentId
      ? {
          key: "environment",
          label: `Environment: ${environment?.environment_name ?? props.environmentId}`,
          remove: () => props.onEnvironmentChange(undefined),
        }
      : undefined,
    props.timeRange !== "all"
      ? {
          key: "time",
          label: `Time: ${props.timeRange}`,
          remove: () => props.onTimeRangeChange("all"),
        }
      : undefined,
    ...props.rules
      .filter((rule) => rule.enabled)
      .map((rule) => ({
        key: rule.field,
        label: `${rule.label}: ${String(rule.value)}`,
        remove: () =>
          props.onRulesChange(
            props.rules.filter((item) => item.field !== rule.field),
          ),
      })),
  ].filter((item): item is { key: string; label: string; remove: () => void } =>
    Boolean(item),
  );

  return (
    <aside className="log-search-panel" aria-label="Search and filters">
      <div className="log-search-panel__heading">
        <div>
          <FilterOutlined />
          <span>Search & filters</span>
        </div>
        {props.dirty && <Tag color="gold">Not applied</Tag>}
      </div>
      <label className="log-search-field">
        <span>
          Find logs{" "}
          <Tooltip title="Searches messages, request paths, trace IDs and error details">
            <InfoCircleOutlined />
          </Tooltip>
        </span>
        <Input
          size="large"
          prefix={<SearchOutlined />}
          value={props.query}
          onChange={(event) => props.onQueryChange(event.target.value)}
          onPressEnter={props.onSearch}
          placeholder="e.g. timeout, trace ID, /checkout"
          aria-label="Search logs"
          allowClear
        />
      </label>

      <Divider titlePlacement="start" plain>
        Scope
      </Divider>
      <div className="log-filter-stack">
        <label>
          Product
          <Select
            showSearch
            optionFilterProp="label"
            value={props.productId}
            onChange={props.onProductChange}
            placeholder="Choose a product"
            options={props.products.map((product) => ({
              value: product.id,
              label: product.name,
            }))}
          />
        </label>
        <label>
          Project
          <Select
            allowClear
            showSearch
            optionFilterProp="label"
            value={props.projectId}
            onChange={props.onProjectChange}
            placeholder="All projects"
            loading={
              props.productId !== undefined && props.projects === undefined
            }
            options={(props.projects ?? []).map((item) => ({
              value: item.project_id,
              label: `${item.project_name}${item.project_code ? ` (${item.project_code})` : ""}`,
            }))}
          />
        </label>
        <label>
          Category
          <Select
            allowClear
            showSearch
            optionFilterProp="label"
            value={props.categoryId}
            onChange={props.onCategoryChange}
            placeholder="All categories"
            loading={
              props.productId !== undefined && props.categories === undefined
            }
            options={(props.categories ?? []).map((item) => ({
              value: item.category_id,
              label: `${item.category_name}${item.category_code ? ` (${item.category_code})` : ""}`,
            }))}
          />
        </label>
        <label>
          Sub feature
          <Select
            allowClear
            showSearch
            optionFilterProp="label"
            value={props.subFeatureId}
            onChange={props.onSubFeatureChange}
            placeholder="All sub features"
            loading={
              props.productId !== undefined && props.subFeatures === undefined
            }
            options={(props.subFeatures ?? []).map((item) => ({
              value: item.category_id,
              label: `${item.category_name}${item.category_code ? ` (${item.category_code})` : ""}`,
            }))}
          />
        </label>
        <label>
          Environment
          <Select
            allowClear
            showSearch
            optionFilterProp="label"
            value={props.environmentId}
            onChange={props.onEnvironmentChange}
            placeholder="All environments"
            loading={
              props.productId !== undefined && props.environments === undefined
            }
            options={(props.environments ?? []).map((item) => ({
              value: item.environment_id,
              label: `${item.environment_name} (${item.environment_code})`,
            }))}
          />
        </label>
      </div>

      <Divider titlePlacement="start" plain>
        Time & details
      </Divider>
      <div className="log-filter-stack">
        <label>
          Time range
          <Select
            value={props.timeRange}
            onChange={props.onTimeRangeChange}
            options={[
              { value: "15m", label: "Last 15 minutes" },
              { value: "1h", label: "Last hour" },
              { value: "24h", label: "Last 24 hours" },
              { value: "7d", label: "Last 7 days" },
              { value: "all", label: "All time" },
            ]}
          />
        </label>
        <label>
          Log level
          <Select
            allowClear
            placeholder="All levels"
            value={levelRule?.value as string | undefined}
            onChange={(value) =>
              setRule("payload.log_level", "Level", "keyword", value)
            }
            options={levelOptions.map((level) => ({
              value: level,
              label: level,
            }))}
          />
        </label>
        <label>
          Status code
          <InputNumber
            min={100}
            max={599}
            precision={0}
            controls={false}
            value={
              typeof statusRule?.value === "number"
                ? statusRule.value
                : undefined
            }
            onChange={(value) =>
              setRule("payload.status_code", "Status", "number", value)
            }
            placeholder="e.g. 404, 500"
          />
        </label>
        <label>
          Source ID
          <InputNumber
            min={1}
            precision={0}
            controls={false}
            value={
              typeof sourceRule?.value === "number"
                ? sourceRule.value
                : undefined
            }
            onChange={(value) =>
              setRule("source_id", "Source", "number", value)
            }
            placeholder="Any source"
          />
        </label>
      </div>

      {activeFilters.length > 0 && (
        <div className="log-active-filters">
          <div>
            <span>Selected filters</span>
            <small>{activeFilters.length}</small>
          </div>
          <div>
            {activeFilters.map((filter) => (
              <Tag
                key={filter.key}
                closable
                onClose={(event) => {
                  event.preventDefault();
                  filter.remove();
                }}
              >
                {filter.label}
              </Tag>
            ))}
          </div>
        </div>
      )}
      <div className="log-search-panel__actions">
        <Button
          icon={<ClearOutlined />}
          disabled={!activeFilters.length}
          onClick={props.onClear}
        >
          Clear all
        </Button>
        <Button
          type="primary"
          icon={<SearchOutlined />}
          loading={props.loading}
          disabled={!props.productId}
          onClick={props.onSearch}
        >
          {props.dirty ? "Apply filters" : "Search again"}
        </Button>
      </div>
    </aside>
  );
}
