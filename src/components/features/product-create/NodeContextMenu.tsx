import type { ReactNode } from "react";
import { Dropdown } from "antd";
import { CopyOutlined, DeleteOutlined, DownOutlined, EditOutlined, PlusOutlined, UpOutlined } from "@ant-design/icons";

interface Props { children: ReactNode; nodeId: string; canAdd: boolean; expanded: boolean; onAdd: () => void; onRename: () => void; onDuplicate: () => void; onDelete: () => void; onMove: (direction: -1 | 1) => void; onToggle: () => void; }
export function NodeContextMenu(props: Props) {
  const items = [
    ...(props.canAdd ? [{ key: "add", label: "Add child", icon: <PlusOutlined />, onClick: props.onAdd }] : []),
    { key: "rename", label: "Rename", icon: <EditOutlined />, onClick: props.onRename },
    { key: "duplicate", label: "Duplicate", icon: <CopyOutlined />, onClick: props.onDuplicate },
    { key: "up", label: "Move up", icon: <UpOutlined />, onClick: () => props.onMove(-1) },
    { key: "down", label: "Move down", icon: <DownOutlined />, onClick: () => props.onMove(1) },
    { key: "copy-id", label: "Copy ID", onClick: () => void navigator.clipboard.writeText(props.nodeId) },
    { key: "toggle", label: props.expanded ? "Collapse all children" : "Expand all children", onClick: props.onToggle },
    { type: "divider" as const }, { key: "delete", danger: true, label: "Delete", icon: <DeleteOutlined />, onClick: props.onDelete },
  ];
  return <Dropdown menu={{ items }} trigger={["contextMenu"]}>{props.children}</Dropdown>;
}
