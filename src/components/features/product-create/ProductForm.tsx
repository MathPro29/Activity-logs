import { useMemo } from "react";
import { Input, Select, Switch } from "antd";
import { useQuery } from "@tanstack/react-query";
import { userService } from "@/services";
import { QUERY_KEYS } from "@/constants";
import type { ProductDraft } from "@/types/types";
import { productDraftSchema } from "@/schemas/productSchema";

interface Props {
  value: ProductDraft;
  codeEdited: boolean;
  onChange: (value: ProductDraft) => void;
  onCodeEdited: () => void;
}

export function ProductForm({
  value,
  codeEdited,
  onChange,
  onCodeEdited,
}: Props) {
  const result = productDraftSchema.safeParse(value);
  const issue = (key: keyof ProductDraft) =>
    result.success
      ? undefined
      : result.error.issues.find((item) => item.path[0] === key)?.message;

  const { data: usersData, isLoading: loadingUsers } = useQuery({
    queryKey: QUERY_KEYS.USERS,
    queryFn: () => userService.getUsers({ page: 1, pageSize: 100 }),
  });

  const userOptions = useMemo(() => {
    if (!usersData?.data) return [];
    return usersData.data.map((u) => {
      const displayName = u.fullName || u.username || u.email;
      const extraInfo = u.email && u.fullName ? ` (${u.email})` : "";
      return {
        value: String(u.id),
        label: `${displayName}${extraInfo}`,
      };
    });
  }, [usersData]);

  return (
    <aside className="product-form-card">
      <div className="product-form-card__title">
        <span>Product information</span>
        <small>Required fields are marked *</small>
      </div>
      <label>
        Product name *
        <Input
          value={value.name}
          status={issue("name") ? "error" : undefined}
          placeholder="e.g. Commerce Platform"
          onChange={(event) => onChange({ ...value, name: event.target.value })}
        />
        <small className="field-error">{issue("name")}</small>
      </label>
      <label>
        Product code *
        <Input
          value={value.code}
          status={issue("code") ? "error" : undefined}
          placeholder="COMMERCE_PLATFORM"
          onChange={(event) => {
            onCodeEdited();
            onChange({
              ...value,
              code: event.target.value
                .toUpperCase()
                .replace(/[^\p{L}\p{M}\p{N}_]/gu, "_"),
            });
          }}
        />
        <small className={issue("code") ? "field-error" : "field-hint"}>
          {issue("code") ??
            (codeEdited ? "Custom code" : "Generated from product name")}
        </small>
      </label>
      <label>
        Description
        <Input.TextArea
          value={value.description}
          maxLength={500}
          showCount
          placeholder="What is this product responsible for?"
          onChange={(event) =>
            onChange({ ...value, description: event.target.value })
          }
        />
      </label>
      <label>
        Owner
        <Select
          showSearch
          allowClear
          loading={loadingUsers}
          value={value.owner || undefined}
          placeholder="Select an owner"
          optionFilterProp="label"
          onChange={(val) => onChange({ ...value, owner: val || "" })}
          options={userOptions}
        />
        <small className="field-hint">
          Select a user to assign as Product Owner.
        </small>
      </label>
      <label>
        Status
        <Select
          value={value.active ? "active" : "inactive"}
          onChange={(status) =>
            onChange({ ...value, active: status === "active" })
          }
          options={[
            { value: "active", label: "Active" },
            { value: "inactive", label: "Inactive" },
          ]}
        />
      </label>
      <div className="product-form-card__status">
        <Switch
          checked={value.active}
          onChange={(active) => onChange({ ...value, active })}
        />
        <div>
          <strong>
            {value.active ? "Ready to use" : "Create as inactive"}
          </strong>
          <span>
            {value.active
              ? "Teams can configure this product immediately."
              : "The hierarchy is created but remains unavailable."}
          </span>
        </div>
      </div>
    </aside>
  );
}
