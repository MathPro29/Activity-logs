import { useEffect, useState } from "react";
import { Button, Empty, message, Segmented, Tabs } from "antd";
import {
  CloseOutlined,
  DeleteOutlined,
  FullscreenOutlined,
  StarFilled,
} from "@ant-design/icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { SearchRecord, SearchRule } from "@/services/log-search.service";
import { customFieldFavoriteService } from "@/services/custom-field-favorite.service";
import { fieldGroups } from "@/features/log-explorer/log-utils";
import { SummaryCard } from "./SummaryCard";
import { JsonTree } from "./JsonTree";

interface Props {
  record: SearchRecord | null;
  productId?: number;
  fullscreen: boolean;
  onFullscreen: (value: boolean) => void;
  onClose: () => void;
  onAddRule: (rule: SearchRule) => void;
}
const typeOf = (value: unknown) =>
  Array.isArray(value) ? "array" : value === null ? "null" : typeof value;
const normalPath = (path: string) =>
  path.replace(/^\$\.?/, "").replace(/^payload\./, "") || "$";

export function RawLogInspector({
  record,
  productId,
  fullscreen,
  onFullscreen,
  onClose,
  onAddRule,
}: Props) {
  const [view, setView] = useState<"sections" | "raw">("sections");
  const client = useQueryClient();
  const favoritesQuery = useQuery({
    queryKey: ["custom-fields", "favorites", productId],
    queryFn: () => customFieldFavoriteService.list(productId!),
    enabled: Boolean(productId),
  });
  const favorites = favoritesQuery.data ?? [];
  const favoritePaths = favorites.map(
    (field) => field.field_path ?? field.field_key,
  );
  const refreshFavorites = () =>
    void client.invalidateQueries({
      queryKey: ["custom-fields", "favorites", productId],
    });
  const addFavorite = useMutation({
    mutationFn: ({
      path,
      name,
      value,
    }: {
      path: string;
      name: string;
      value: unknown;
    }) =>
      customFieldFavoriteService.add({
        product_id: productId!,
        field_path: normalPath(path),
        display_name: name,
        sample_value: value,
        detected_type: typeOf(value),
      }),
    onSuccess: () => {
      message.success("Favorite field added");
      refreshFavorites();
    },
    onError: () => message.error("Could not add favorite field"),
  });
  const removeFavorite = useMutation({
    mutationFn: customFieldFavoriteService.remove,
    onSuccess: () => {
      message.success("Favorite field removed");
      refreshFavorites();
    },
    onError: () => message.error("Could not remove favorite field"),
  });
  useEffect(() => {
    const handler = (event: KeyboardEvent) =>
      event.key === "Escape" && (fullscreen ? onFullscreen(false) : onClose());
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [fullscreen, onClose, onFullscreen]);
  if (!record)
    return (
      <aside className="log-inspector log-inspector--empty">
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="Select a log to inspect its structured data"
        />
      </aside>
    );
  const groups = fieldGroups(record);
  const pending = addFavorite.isPending || removeFavorite.isPending;
  const addFilter = (path: string, value: unknown, exclude: boolean) =>
    onAddRule({
      id: crypto.randomUUID(),
      field: path.replace(/^\$\./, ""),
      label: path.split(".").at(-1) ?? path,
      type: typeof value === "number" ? "number" : "keyword",
      operator: exclude ? "neq" : "eq",
      value: typeof value === "number" ? value : String(value),
      enabled: true,
    });
  const toggleFavorite = (path: string, name: string, value: unknown) => {
    if (!productId) {
      message.warning("Select a product before adding a favorite");
      return;
    }
    const field = favorites.find(
      (item) => (item.field_path ?? item.field_key) === normalPath(path),
    );
    if (field) removeFavorite.mutate(field.field_definition_id);
    else addFavorite.mutate({ path, name, value });
  };
  const tree = (value: unknown, rootPath: string) => (
    <JsonTree
      value={value}
      rootPath={rootPath}
      onFilter={addFilter}
      favoritePaths={favoritePaths}
      favoriteBusy={pending}
      onFavorite={toggleFavorite}
    />
  );
  const items = [
    {
      key: "summary",
      label: "Summary",
      children: <SummaryCard record={record} />,
    },
    {
      key: "request",
      label: "Request",
      children: tree(groups.request, "$.request"),
    },
    {
      key: "response",
      label: "Response",
      children: tree(groups.response, "$.response"),
    },
    {
      key: "headers",
      label: "Headers",
      children: tree(groups.headers, "$.headers"),
    },
    {
      key: "query",
      label: "Query parameters",
      children: tree(groups.query, "$.query"),
    },
    { key: "body", label: "Body", children: tree(groups.body, "$.body") },
    {
      key: "metadata",
      label: "Metadata",
      children: tree(groups.metadata, "$.metadata"),
    },
    {
      key: "trace",
      label: "Trace information",
      children: tree(groups.trace, "$.trace"),
    },
    {
      key: "custom",
      label: "Custom fields",
      children: (
        <div className="log-custom-fields">
          <div className="log-favorite-fields">
            <h3>
              <StarFilled /> Favorite fields
            </h3>
            {favorites.length ? (
              favorites.map((field) => (
                <div
                  className="log-favorite-field"
                  key={field.field_definition_id}
                >
                  <div>
                    <strong>{field.display_name ?? field.field_key}</strong>
                    <span>{field.field_path ?? field.field_key}</span>
                  </div>
                  <Button
                    type="text"
                    danger
                    icon={<DeleteOutlined />}
                    loading={removeFavorite.isPending}
                    onClick={() =>
                      removeFavorite.mutate(field.field_definition_id)
                    }
                    aria-label={`Remove ${field.display_name ?? field.field_key} from favorites`}
                  />
                </div>
              ))
            ) : (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="No favorite fields yet"
              />
            )}
          </div>
          {tree(groups.custom, "$.custom_fields")}
        </div>
      ),
    },
  ];
  return (
    <aside
      className={`log-inspector ${fullscreen ? "is-fullscreen" : ""}`}
      aria-label="Raw log inspector"
    >
      <header className="log-inspector__toolbar">
        <div>
          <strong>Log inspector</strong>
          <span>Masked sensitive values</span>
        </div>
        <Segmented
          size="small"
          value={view}
          onChange={(value) => setView(value as "sections" | "raw")}
          options={[
            { value: "sections", label: "Sections" },
            { value: "raw", label: "Raw JSON" },
          ]}
        />
        <Button
          type="text"
          icon={<FullscreenOutlined />}
          onClick={() => onFullscreen(!fullscreen)}
          aria-label="Toggle full screen"
        />
        <Button
          type="text"
          icon={<CloseOutlined />}
          onClick={onClose}
          aria-label="Close inspector"
        />
      </header>
      <div className="log-inspector__body">
        {view === "raw" ? (
          tree(record, "$")
        ) : (
          <Tabs tabPosition="top" items={items} />
        )}
      </div>
    </aside>
  );
}
