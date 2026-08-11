/* eslint-disable react-hooks/refs -- dnd-kit's sortable hook exposes render-time binding props. */
import { Button, Tooltip } from "antd";
import {
  CaretDownOutlined,
  CaretRightOutlined,
  FolderOutlined,
  HolderOutlined,
  MoreOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { HierarchyNode } from "@/types/types";
import { NodeContextMenu } from "./NodeContextMenu";

interface Props {
  node: HierarchyNode;
  expanded: boolean;
  hasChildren: boolean;
  onAdd: () => void;
  onRename: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onMove: (direction: -1 | 1) => void;
  onToggle: () => void;
}
export function TreeNode(props: Props) {
  const sortable = useSortable({
    id: props.node.id,
    data: { node: props.node },
  });
  const style = {
    transform: CSS.Transform.toString(sortable.transform),
    transition: sortable.transition,
  };
  return (
    <NodeContextMenu {...props} nodeId={props.node.id} canAdd>
      <div
        ref={sortable.setNodeRef}
        style={style}
        className={`hierarchy-node hierarchy-node--${props.node.kind}`}
      >
        <div
          className="hierarchy-node__indent"
          style={{ width: props.node.depth * 24 }}
        />
        <button
          className="hierarchy-node__toggle"
          type="button"
          disabled={!props.hasChildren}
          onClick={props.onToggle}
          aria-label={props.expanded ? "Collapse" : "Expand"}
        >
          {props.hasChildren ? (
            props.expanded ? (
              <CaretDownOutlined />
            ) : (
              <CaretRightOutlined />
            )
          ) : null}
        </button>
        <button
          className="hierarchy-node__drag"
          type="button"
          {...sortable.attributes}
          {...sortable.listeners}
          aria-label={`Drag ${props.node.name}`}
        >
          <HolderOutlined />
        </button>
        <FolderOutlined className="hierarchy-node__type" />
        <button
          type="button"
          className="hierarchy-node__label"
          onDoubleClick={props.onRename}
        >
          <strong>{props.node.name}</strong>
          <span>{props.node.code}</span>
        </button>
        <Tooltip
          title={`Add ${props.node.kind === "project" ? "feature" : "sub feature"}`}
        >
          <Button
            type="text"
            size="small"
            icon={<PlusOutlined />}
            onClick={props.onAdd}
            aria-label="Add child"
          />
        </Tooltip>
        <Button
          type="text"
          size="small"
          icon={<MoreOutlined />}
          aria-label="Open node menu"
        />
      </div>
    </NodeContextMenu>
  );
}
