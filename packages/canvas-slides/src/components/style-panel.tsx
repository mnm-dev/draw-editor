import {
  DefaultColorStyle,
  DefaultStylePanel,
  DefaultStylePanelContent,
  getColorValue,
  StylePanelColorPicker,
  StylePanelDashPicker,
  StylePanelFillPicker,
  StylePanelFontPicker,
  StylePanelOpacityPicker,
  StylePanelSection,
  StylePanelSizePicker,
  TLDefaultColorStyle,
  TldrawUiButton,
  TldrawUiButtonIcon,
  TldrawUiPopover,
  TldrawUiPopoverContent,
  TldrawUiPopoverTrigger,
  TLUiStylePanelProps,
  useEditor,
  useRelevantStyles,
  useTranslation,
  useValue,
} from "@draw-editor/core";

function ColorsPopover({ disabled }: { disabled?: boolean }) {
  const msg = useTranslation();
  const editor = useEditor();
  const relevantStyles = useRelevantStyles();
  const color = relevantStyles?.get(DefaultColorStyle);
  const currentColor = useValue(
    "mobile style panel current color",
    () => {
      const colors = editor.getCurrentTheme().colors[editor.getColorMode()];
      return getColorValue(
        colors,
        color?.type === "shared"
          ? (color.value as TLDefaultColorStyle)
          : "black",
        "solid",
      );
    },
    [editor, color],
  );

  return (
    <TldrawUiPopover id="styles-panel-colors-popover">
      <TldrawUiPopoverTrigger>
        <TldrawUiButton
          type="tool"
          style={{
            color: disabled ? "var(--tl-color-muted-1)" : currentColor,
          }}
          title={msg("style-panel.color")}
          disabled={disabled}
        >
          <TldrawUiButtonIcon icon="blob" />
        </TldrawUiButton>
      </TldrawUiPopoverTrigger>

      <TldrawUiPopoverContent side="left" align="center">
        <DefaultStylePanel isMobile>
          <StylePanelSection>
            <StylePanelColorPicker />
            <StylePanelOpacityPicker />
          </StylePanelSection>
        </DefaultStylePanel>
      </TldrawUiPopoverContent>
    </TldrawUiPopover>
  );
}

function FillPopover({ disabled }: { disabled?: boolean }) {
  const msg = useTranslation();
  return (
    <TldrawUiPopover id="styles-panel-fill-popover">
      <TldrawUiPopoverTrigger>
        <TldrawUiButton
          type="tool"
          style={{
            color: disabled
              ? "var(--tl-color-muted-1)"
              : "var(--tl-color-text)",
          }}
          title={msg("style-panel.fill")}
          disabled={disabled}
        >
          <TldrawUiButtonIcon icon="fill-icon" />
        </TldrawUiButton>
      </TldrawUiPopoverTrigger>

      <TldrawUiPopoverContent side="left" align="center">
        <DefaultStylePanel isMobile>
          <StylePanelSection>
            <StylePanelFillPicker />
          </StylePanelSection>
        </DefaultStylePanel>
      </TldrawUiPopoverContent>
    </TldrawUiPopover>
  );
}
function DashPopover({ disabled }: { disabled?: boolean }) {
  const msg = useTranslation();
  return (
    <TldrawUiPopover id="styles-panel-dash-popover">
      <TldrawUiPopoverTrigger>
        <TldrawUiButton
          type="tool"
          style={{
            color: disabled
              ? "var(--tl-color-muted-1)"
              : "var(--tl-color-text)",
          }}
          title={msg("style-panel.dash")}
          disabled={disabled}
        >
          <TldrawUiButtonIcon icon="dash-icon" />
        </TldrawUiButton>
      </TldrawUiPopoverTrigger>

      <TldrawUiPopoverContent side="left" align="center">
        <DefaultStylePanel isMobile>
          <StylePanelSection>
            <StylePanelDashPicker />
          </StylePanelSection>
        </DefaultStylePanel>
      </TldrawUiPopoverContent>
    </TldrawUiPopover>
  );
}
function SizePopover({ disabled }: { disabled?: boolean }) {
  const msg = useTranslation();
  return (
    <TldrawUiPopover id="styles-panel-size-popover">
      <TldrawUiPopoverTrigger>
        <TldrawUiButton
          type="tool"
          style={{
            color: disabled
              ? "var(--tl-color-muted-1)"
              : "var(--tl-color-text)",
          }}
          title={msg("style-panel.size")}
          disabled={disabled}
        >
          <TldrawUiButtonIcon icon="font-size" />
        </TldrawUiButton>
      </TldrawUiPopoverTrigger>

      <TldrawUiPopoverContent side="left" align="center">
        <DefaultStylePanel isMobile>
          <StylePanelSection>
            <StylePanelSizePicker />
          </StylePanelSection>
        </DefaultStylePanel>
      </TldrawUiPopoverContent>
    </TldrawUiPopover>
  );
}
function FontPopover({ disabled }: { disabled?: boolean }) {
  const msg = useTranslation();
  return (
    <TldrawUiPopover id="styles-panel-font-popover">
      <TldrawUiPopoverTrigger>
        <TldrawUiButton
          type="tool"
          style={{
            color: disabled
              ? "var(--tl-color-muted-1)"
              : "var(--tl-color-text)",
          }}
          title={msg("style-panel.font")}
          disabled={disabled}
        >
          <TldrawUiButtonIcon icon="font-icon" />
        </TldrawUiButton>
      </TldrawUiPopoverTrigger>

      <TldrawUiPopoverContent side="left" align="center">
        <DefaultStylePanel isMobile>
          <StylePanelSection>
            <StylePanelFontPicker />
          </StylePanelSection>
        </DefaultStylePanel>
      </TldrawUiPopoverContent>
    </TldrawUiPopover>
  );
}

export function StylePanel({
  isMobile,
  styles,
  children,
}: TLUiStylePanelProps) {
  const editor = useEditor();
  const disabled = useValue(
    "disable style panel",
    () => editor.isInAny("hand", "zoom", "eraser", "laser"),
    [editor],
  );
  console.log({ styles });
  if (isMobile)
    return (
      <DefaultStylePanel isMobile>
        <DefaultStylePanelContent />
      </DefaultStylePanel>
    );

  return (
    <div style={{ position: "fixed" }}>
      <ColorsPopover disabled={disabled} />
      <FillPopover disabled={disabled} />
      <DashPopover disabled={disabled} />
      <SizePopover disabled={disabled} />
      <FontPopover disabled={disabled} />
    </div>
  );
}
