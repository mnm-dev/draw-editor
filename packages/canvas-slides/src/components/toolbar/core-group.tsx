import {
  TldrawUiButton,
  TldrawUiButtonIcon,
  TldrawUiMenuGroup,
  TldrawUiPopover,
  TldrawUiPopoverContent,
  TldrawUiPopoverTrigger,
  ToolbarItem,
  useEditor,
  useTranslation,
  useValue,
} from "@draw-editor/core";

const CORE_GROUP_ITEMS = ["select", "hand", "laser"];

export function CoreToolBarGroup() {
  const msg = useTranslation();
  const editor = useEditor();
  const isReadonly = useValue("isReadonly", () => editor.getIsReadonly(), [
    editor,
  ]);
  if (isReadonly) return null;
  return (
    <TldrawUiMenuGroup id="core">
      <TldrawUiPopover id="core-tools-popover">
        <TldrawUiPopoverTrigger>
          <TldrawUiButton
            type="tool"
            className="tlui-button tlui-button__tool"
            title={msg("tool-panel.core")}
          >
            <TldrawUiButtonIcon icon="core-tools" />
          </TldrawUiButton>
        </TldrawUiPopoverTrigger>

        <TldrawUiPopoverContent side="top" align="center" sideOffset={8}>
          {CORE_GROUP_ITEMS.map((id) => (
            <ToolbarItem key={id} tool={id} />
          ))}
        </TldrawUiPopoverContent>
      </TldrawUiPopover>
    </TldrawUiMenuGroup>
  );
}
