import { useRef } from "react";
import { Button, Input, Tooltip, message } from "antd";
import { CompressOutlined, DownloadOutlined, ExpandOutlined, RedoOutlined, SearchOutlined, UndoOutlined, UploadOutlined } from "@ant-design/icons";

interface Props { query: string; canUndo: boolean; canRedo: boolean; onQuery: (value: string) => void; onExpand: () => void; onCollapse: () => void; onUndo: () => void; onRedo: () => void; onImport: (value: unknown) => void; onExport: () => void; }
export function SearchToolbar(props: Props) {
  const input = useRef<HTMLInputElement>(null);
  const readFile = async (file?: File) => { if (!file) return; try { props.onImport(JSON.parse(await file.text())); } catch { message.error("The selected file is not valid hierarchy JSON."); } if (input.current) input.current.value = ""; };
  return <div className="hierarchy-toolbar"><Input prefix={<SearchOutlined />} value={props.query} placeholder="Search hierarchy" allowClear onChange={(event) => props.onQuery(event.target.value)} />
    <div><Tooltip title="Expand all"><Button icon={<ExpandOutlined />} onClick={props.onExpand} aria-label="Expand all" /></Tooltip><Tooltip title="Collapse all"><Button icon={<CompressOutlined />} onClick={props.onCollapse} aria-label="Collapse all" /></Tooltip><Button icon={<UploadOutlined />} onClick={() => input.current?.click()}>Import JSON</Button><input ref={input} hidden type="file" accept="application/json" onChange={(event) => void readFile(event.target.files?.[0])} /><Button icon={<DownloadOutlined />} onClick={props.onExport}>Export JSON</Button><Tooltip title="Undo (Ctrl+Z)"><Button disabled={!props.canUndo} icon={<UndoOutlined />} onClick={props.onUndo} aria-label="Undo" /></Tooltip><Tooltip title="Redo (Ctrl+Shift+Z)"><Button disabled={!props.canRedo} icon={<RedoOutlined />} onClick={props.onRedo} aria-label="Redo" /></Tooltip></div>
  </div>;
}

