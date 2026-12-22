import {
  TldrawUiButton,
  TldrawUiButtonIcon,
  TldrawUiMenuGroup,
  TldrawUiPopover,
  TldrawUiPopoverContent,
  TldrawUiPopoverTrigger,
  useTranslation,
  TldrawUiMenuToolItem,
  useEditor,
  useValue,
} from "@draw-editor/core";
import { useInstruments } from "../instruments/provider";

const GEOMETRY_TOOL_IDS = [
  "ruler",
  "protractor",
  "set-square",
  "compass",
] as const;

export function GeometryToolbarGroup() {
  const msg = useTranslation();

  const { ruler, protractor, setSquare, compass } = useInstruments();
  const editor = useEditor();
  const isReadonly = useValue("isReadonly", () => editor.getIsReadonly(), [
    editor,
  ]);

  const activeMap = {
    ruler: Boolean(ruler),
    protractor: Boolean(protractor),
    "set-square": Boolean(setSquare),
    compass: Boolean(compass),
  };
  if (isReadonly) return null;

  return (
    <TldrawUiMenuGroup id="geo">
      <TldrawUiPopover id="geometry-tools-popover">
        <TldrawUiPopoverTrigger>
          <TldrawUiButton
            type="tool"
            className="tlui-button tlui-button__tool"
            title={msg("tool-panel.geo")}
          >
            <TldrawUiButtonIcon icon="geo-tools" />
          </TldrawUiButton>
        </TldrawUiPopoverTrigger>

        <TldrawUiPopoverContent side="top" align="center">
          {GEOMETRY_TOOL_IDS.map((id) => (
            <TldrawUiMenuToolItem
              key={id}
              toolId={id}
              isSelected={activeMap[id]}
            />
          ))}
        </TldrawUiPopoverContent>
      </TldrawUiPopover>
    </TldrawUiMenuGroup>
  );
}
