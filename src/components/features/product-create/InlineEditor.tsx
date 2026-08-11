import { useEffect, useState } from "react";
import { Button, Input } from "antd";
import type { HierarchyNode } from "@/types/types";
import {
  duplicateCodes,
  toCode,
} from "@/utils/hierarchy";

interface Props {
  node: HierarchyNode;
  nodes: HierarchyNode[];
  onSave: (name: string, code: string) => void;
  onCancel: () => void;
}
export function InlineEditor({ node, nodes, onSave, onCancel }: Props) {
  const [name, setName] = useState(node.name);
  const [code, setCode] = useState(node.code);
  const [manualCode, setManualCode] = useState(Boolean(node.code));
  const candidate = { ...node, name, code: toCode(code || name) };
  const duplicate = duplicateCodes(nodes, candidate);
  const valid =
    name.trim().length > 0 && candidate.code.length > 0 && !duplicate;
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onCancel]);
  return (
    <div
      className="hierarchy-inline-editor"
      style={{ paddingLeft: node.depth * 24 + 40 }}
    >
      <div>
        <Input
          autoFocus
          value={name}
          placeholder={`${node.kind === "project" ? "Project" : "Feature"} name`}
          onChange={(event) => {
            setName(event.target.value);
            if (!manualCode) setCode(toCode(event.target.value));
          }}
          onPressEnter={() => valid && onSave(name, candidate.code)}
        />
        <Input
          value={code}
          placeholder="CODE"
          onChange={(event) => {
            setManualCode(true);
            setCode(toCode(event.target.value));
          }}
          onPressEnter={() => valid && onSave(name, candidate.code)}
        />
      </div>
      {duplicate && <span>Code already exists under this parent.</span>}
      <div>
        <Button
          size="small"
          type="primary"
          disabled={!valid}
          onClick={() => onSave(name, candidate.code)}
        >
          Save
        </Button>
        <Button size="small" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
