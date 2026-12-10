import {
  DefaultContextMenu,
  DefaultContextMenuContent,
  useEditor,
  useValue,
} from "@draw-editor/core";

export function ContextMenu() {
  const editor = useEditor();
  const isFocusMode = useValue(
    "isFocusMode",
    () => editor.getInstanceState().isFocusMode,
    [editor],
  );

  return (
    <DefaultContextMenu disabled={isFocusMode}>
      <DefaultContextMenuContent />
    </DefaultContextMenu>
  );
}
