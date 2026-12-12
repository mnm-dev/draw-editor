import {
  TldrawUiButton,
  TldrawUiButtonIcon,
  TldrawUiGrid,
  TldrawUiMenuGroup,
  TldrawUiPopover,
  TldrawUiPopoverContent,
  TldrawUiPopoverTrigger,
  ToolbarItem,
  useEditor,
  useTranslation,
  useValue,
} from "@draw-editor/core";

const SHAPES_GROUP_ITEMS = [
  "line",
  "arrow",
  "rectangle",
  "ellipse",
  "triangle",
  "diamond",
  "hexagon",
  "trapezoid",
  "rhombus",
  "pentagon",
  "oval",
  "star",
];

export function ShapesToolBarGroup() {
  const msg = useTranslation();
  const editor = useEditor();
  const isReadonly = useValue("isReadonly", () => editor.getIsReadonly(), [
    editor,
  ]);
  if (!isReadonly)
    return (
      <TldrawUiMenuGroup id="shapes">
        <TldrawUiPopover id="shapes-tools-popover">
          <TldrawUiPopoverTrigger>
            <TldrawUiButton
              type="tool"
              className="tlui-button tlui-button__tool"
              title={msg("tool-panel.core")}
            >
              <TldrawUiButtonIcon icon="shapes-tools" />
            </TldrawUiButton>
          </TldrawUiPopoverTrigger>

          <TldrawUiPopoverContent side="top" align="center" sideOffset={8}>
            <TldrawUiGrid>
              {SHAPES_GROUP_ITEMS.map((id) => (
                <ToolbarItem key={id} tool={id} />
              ))}
            </TldrawUiGrid>
          </TldrawUiPopoverContent>
        </TldrawUiPopover>
      </TldrawUiMenuGroup>
    );
  return null;
}
