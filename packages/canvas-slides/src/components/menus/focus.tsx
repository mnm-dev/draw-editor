import {
  TldrawUiButton,
  TldrawUiButtonIcon,
  useActions,
  useEditor,
  useTranslation,
  useValue,
} from "@draw-editor/core";

export function FocusModeMenu() {
  const editor = useEditor();
  const { "toggle-focus-mode": toggleFocus } = useActions();
  const msg = useTranslation();
  const pages = useValue("pages", () => editor.getPages(), [editor]);
  const currentPageId = useValue(
    "currentPageId",
    () => editor.getCurrentPageId(),
    [editor],
  );
  const currentIndex = pages.findIndex((p) => p.id === currentPageId);

  return (
    <>
      <div className="tlui-layout__top">
        <TldrawUiButton
          type="icon"
          className="tlui-focus-button"
          title={msg("focus-mode.toggle-focus-mode")}
          onClick={() => toggleFocus.onSelect("menu")}
        >
          <TldrawUiButtonIcon icon="close" />
        </TldrawUiButton>
      </div>
      <span style={{ fontVariantNumeric: "tabular-nums", fontWeight: 600 }}>
        {currentIndex + 1} / {pages.length} · {pages[currentIndex]?.name}
      </span>
    </>
  );
}
