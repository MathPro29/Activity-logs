import { Input, Modal } from "antd";
import type { FeatureHierarchyEditor } from "@/features/product-setup/hooks/useFeatureHierarchyEditor";
import { toCode } from "@/features/product-setup/utils/hierarchyValidator";

export function FeatureEditorModal({
  editor,
}: {
  editor: FeatureHierarchyEditor;
}) {
  return (
    <Modal
      title={
        editor.editingNode
          ? "Edit Feature"
          : editor.parentTargetId
            ? "Add Sub Feature"
            : "Add Root Feature"
      }
      open={editor.isModalOpen}
      onOk={editor.saveModal}
      onCancel={() => editor.setIsModalOpen(false)}
      okText={editor.editingNode ? "Update Feature" : "Create Feature"}
      okButtonProps={{ className: "bg-zinc-900 hover:bg-zinc-800" }}
    >
      {" "}
      <div className="space-y-4 py-2">
        <div>
          <label className="text-xs font-semibold text-zinc-700 block mb-1">
            Feature Name *
          </label>
          <Input
            placeholder="e.g. Authentication or Login"
            value={editor.draft.name}
            onChange={(event) =>
              editor.setDraft((current) => ({
                ...current,
                name: event.target.value,
                code: toCode(event.target.value),
              }))
            }
            autoFocus
          />
        </div>
        <p className="text-xs text-zinc-500">
          Code is generated automatically from the feature name.
        </p>
      </div>{" "}
    </Modal>
  );
}
