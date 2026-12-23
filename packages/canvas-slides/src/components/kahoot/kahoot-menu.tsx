import { useEffect, useRef, useState } from "react";
import {
  TldrawUiButton,
  TldrawUiButtonIcon,
  TldrawUiPopover,
  TldrawUiPopoverContent,
  TldrawUiPopoverTrigger,
  useEditor,
} from "@draw-editor/core";
import {
  KAHOOT_BACKGROUND,
  KAHOOT_EMBED_DEFINITION,
  parseKahootInput,
} from "../../utilities/kahoot";

const INPUT_STYLE = {
  height: 32,
  padding: "0 10px",
  fontSize: 12,
  borderRadius: 6,
  border: "1px solid var(--tl-color-divider)",
  background: "var(--tl-color-background)",
  color: "var(--tl-color-text)",
  outline: "none",
  fontFamily: "inherit",
} as const;

export function KahootMenu() {
  const editor = useEditor();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    const frame = requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    });
    return () => cancelAnimationFrame(frame);
  }, [open]);

  const insertKahoot = () => {
    const link = parseKahootInput(value);
    if (!link) {
      setError("Enter a valid Kahoot join link or game PIN.");
      return;
    }

    editor.putExternalContent({
      type: "embed",
      url: link.url,
      point: editor.getViewportPageBounds().center,
      embed: KAHOOT_EMBED_DEFINITION,
    });

    setValue("");
    setError(null);
    setOpen(false);
  };

  return (
    <TldrawUiPopover
      id="kahoot-insert-popover"
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) setError(null);
      }}
    >
      <TldrawUiPopoverTrigger>
        <TldrawUiButton
          type="icon"
          title="Add Kahoot challenge"
          aria-label="Add Kahoot challenge"
        >
          <TldrawUiButtonIcon icon="kahoot" />
        </TldrawUiButton>
      </TldrawUiPopoverTrigger>

      <TldrawUiPopoverContent
        side="bottom"
        align="start"
        sideOffset={8}
        autoFocusFirstButton={false}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 10,
            padding: 12,
            width: 308,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
            <div
              style={{
                width: 30,
                height: 30,
                flexShrink: 0,
                borderRadius: 8,
                background: KAHOOT_BACKGROUND,
                color: "#ffffff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 16,
                fontWeight: 800,
                fontFamily: "system-ui, -apple-system, sans-serif",
              }}
            >
              K
            </div>
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  color: "var(--tl-color-text)",
                  lineHeight: 1.25,
                }}
              >
                Add Kahoot challenge
              </div>
              <div
                style={{
                  fontSize: 10,
                  color: "var(--tl-color-text-3)",
                  lineHeight: 1.35,
                }}
              >
                Paste a join link or enter a game PIN
              </div>
            </div>
          </div>

          <input
            ref={inputRef}
            value={value}
            placeholder="https://kahoot.it/?pin=544589"
            aria-label="Kahoot link or game PIN"
            spellCheck={false}
            autoComplete="off"
            onChange={(event) => {
              setValue(event.target.value);
              if (error) setError(null);
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                insertKahoot();
              }
            }}
            style={INPUT_STYLE}
          />

          {error && (
            <div
              role="alert"
              style={{
                fontSize: 10,
                lineHeight: 1.35,
                color: "var(--tl-color-danger)",
              }}
            >
              {error}
            </div>
          )}

          <div
            style={{
              fontSize: 10,
              lineHeight: 1.45,
              color: "var(--tl-color-text-3)",
            }}
          >
            You can also paste a Kahoot link directly onto the slide. Live game
            PINs change every session — use a self-paced challenge link for
            reusable slides, or select an embed to update its PIN in place.
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "flex-end",
              gap: 6,
              paddingTop: 2,
            }}
          >
            <TldrawUiButton
              type="normal"
              onClick={() => setOpen(false)}
              style={{ height: 28, padding: "0 10px", fontSize: 11 }}
            >
              Cancel
            </TldrawUiButton>
            <TldrawUiButton
              type="primary"
              disabled={!value.trim()}
              onClick={insertKahoot}
              style={{ height: 28, padding: "0 10px", fontSize: 11 }}
            >
              Insert
            </TldrawUiButton>
          </div>
        </div>
      </TldrawUiPopoverContent>
    </TldrawUiPopover>
  );
}
