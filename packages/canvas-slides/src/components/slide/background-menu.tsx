import {
  TldrawUiButton,
  TldrawUiButtonIcon,
  TldrawUiPopover,
  TldrawUiPopoverContent,
  TldrawUiPopoverTrigger,
  useEditor,
  useValue,
} from "@draw-editor/core";
import { useConfig } from "../../config";
import {
  resolveSlideBackground,
  setAllPagesSlideBackground,
  setPageSlideBackground,
  type SlideBackgroundStyle,
} from "../../utilities/slide-background";
import {
  SLIDE_BACKGROUND_OPTIONS,
  SlideBackgroundPattern,
} from "./backgrounds";

export function SlideBackgroundMenu() {
  const editor = useEditor();
  const { slideBackground: defaultBackground } = useConfig();
  const isDarkMode = useValue("isDarkMode", () => editor.user.getIsDarkMode(), [
    editor,
  ]);
  const currentPage = useValue(
    "currentPage",
    () => editor.getCurrentPage(),
    [editor],
  );
  const currentBackground = resolveSlideBackground(
    currentPage,
    defaultBackground,
  );

  const selectBackground = (style: SlideBackgroundStyle) => {
    setPageSlideBackground(editor, currentPage.id, style);
  };

  return (
    <TldrawUiPopover id="slide-background-popover">
      <TldrawUiPopoverTrigger>
        <TldrawUiButton
          type="icon"
          title="Slide background"
          aria-label="Slide background"
        >
          <TldrawUiButtonIcon icon="slide-background" />
        </TldrawUiButton>
      </TldrawUiPopoverTrigger>

      <TldrawUiPopoverContent side="bottom" align="start" sideOffset={8}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 8,
            padding: 10,
            width: 276,
          }}
        >
          <div
            style={{
              fontSize: 12,
              fontWeight: 600,
              color: "var(--tl-color-text)",
            }}
          >
            Slide background
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
              gap: 6,
            }}
          >
            {SLIDE_BACKGROUND_OPTIONS.map((option) => {
              const selected = currentBackground === option.id;

              return (
                <TldrawUiButton
                  key={option.id}
                  type="normal"
                  isActive={selected}
                  title={option.description}
                  onClick={() => selectBackground(option.id)}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "stretch",
                    gap: 5,
                    height: "auto",
                    padding: 4,
                    borderRadius: 6,
                    border: selected
                      ? "2px solid var(--tl-color-selected)"
                      : "1px solid var(--tl-color-divider)",
                    background: selected
                      ? "var(--tl-color-muted-2)"
                      : "transparent",
                  }}
                >
                  <div
                    style={{
                      position: "relative",
                      height: 46,
                      overflow: "hidden",
                      borderRadius: 4,
                      border: "1px solid var(--tl-color-divider)",
                      background: "var(--tl-color-background)",
                    }}
                  >
                    <SlideBackgroundPattern
                      style={option.id}
                      isDarkMode={isDarkMode}
                      unit={10}
                    />
                  </div>
                  <div style={{ textAlign: "left", padding: "0 2px 2px" }}>
                    <div
                      style={{
                        fontSize: 11,
                        fontWeight: 600,
                        lineHeight: 1.2,
                        color: "var(--tl-color-text)",
                      }}
                    >
                      {option.label}
                    </div>
                    <div
                      style={{
                        fontSize: 10,
                        lineHeight: 1.25,
                        color: "var(--tl-color-text-3)",
                      }}
                    >
                      {option.description}
                    </div>
                  </div>
                </TldrawUiButton>
              );
            })}
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
              paddingTop: 8,
              borderTop: "1px solid var(--tl-color-divider)",
            }}
          >
            <span
              style={{
                fontSize: 10,
                color: "var(--tl-color-text-3)",
              }}
            >
              Changes the current slide
            </span>
            <TldrawUiButton
              type="normal"
              title="Apply this background to every slide"
              onClick={() =>
                setAllPagesSlideBackground(editor, currentBackground)
              }
              style={{
                height: 26,
                padding: "0 8px",
                fontSize: 11,
                fontWeight: 600,
              }}
            >
              Apply to all
            </TldrawUiButton>
          </div>
        </div>
      </TldrawUiPopoverContent>
    </TldrawUiPopover>
  );
}
