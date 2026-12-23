import { useState } from "react";
import {
  PageRecordType,
  TLPageId,
  TldrawUiButton,
  TldrawUiButtonIcon,
  TldrawUiButtonLabel,
  TldrawUiPopover,
  TldrawUiPopoverContent,
  TldrawUiPopoverTrigger,
  useEditor,
  useValue,
} from "@draw-editor/core";
import { exportSlidesToPdf } from "../../utilities/export-pdf";
import { useConfig } from "../../config";
import { KahootMenu } from "../kahoot/kahoot-menu";
import { SlideBackgroundMenu } from "../slide/background-menu";
import {
  resolveSlideBackground,
  SLIDE_BACKGROUND_META_KEY,
} from "../../utilities/slide-background";

export function PageMenu() {
  const editor = useEditor();
  const {
    allowGeneratePDF,
    allowPresentSlides,
    slideBackground: defaultBackground,
  } = useConfig();
  const pages = useValue("pages", () => editor.getPages(), [editor]);
  const currentPageId = useValue(
    "currentPageId",
    () => editor.getCurrentPageId(),
    [editor],
  );
  const isReadonly = useValue(
    "isReadonly",
    () => editor.getInstanceState().isReadonly,
    [editor],
  );
  const currentIndex = pages.findIndex((p) => p.id === currentPageId);

  const [editingPageId, setEditingPageId] = useState<TLPageId | null>(null);
  const [draftName, setDraftName] = useState("");

  const startRename = (id: TLPageId, currentName: string) => {
    if (isReadonly) return;
    setEditingPageId(id);
    setDraftName(currentName);
  };

  const commitRename = () => {
    if (!editingPageId) return;
    const trimmed = draftName.trim();
    if (trimmed) {
      editor.updatePage({ id: editingPageId, name: trimmed });
    }
    setEditingPageId(null);
  };

  const addSlide = () => {
    const id = PageRecordType.createId();
    const background = resolveSlideBackground(
      editor.getCurrentPage(),
      defaultBackground,
    );
    editor.createPage({
      id,
      name: `Slide ${pages.length + 1}`,
      meta: { [SLIDE_BACKGROUND_META_KEY]: background },
    });
    editor.setCurrentPage(id);
  };

  const deleteCurrentSlide = () => {
    if (pages.length <= 1) return;
    const fallback = pages[currentIndex - 1] ?? pages[currentIndex + 1];
    editor.deletePage(currentPageId);
    if (fallback) editor.setCurrentPage(fallback.id);
  };

  const moveSlide = (fromIdx: number, toIdx: number) => {
    const source = pages[fromIdx];
    const target = pages[toIdx];
    if (!source || !target) return;
    editor.updatePage({ id: source.id, index: target.index });
    editor.updatePage({ id: target.id, index: source.index });
  };

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 0 }}>
      <TldrawUiPopover id="slide-switcher-popover">
        <TldrawUiPopoverTrigger>
          <TldrawUiButton
            type="normal"
            title="Switch, rename, or reorder slides"
          >
            <TldrawUiButtonLabel>
              {currentIndex + 1} / {pages.length} · {pages[currentIndex]?.name}
            </TldrawUiButtonLabel>
          </TldrawUiButton>
        </TldrawUiPopoverTrigger>

        <TldrawUiPopoverContent side="top" align="start">
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 4,
              padding: 6,
              minWidth: 270,
            }}
          >
            {pages.map((page, idx) => {
              const isRenaming = editingPageId === page.id;

              return (
                <div
                  key={page.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 4,
                    borderRadius: 6,
                    background:
                      page.id === currentPageId
                        ? "var(--tl-color-muted-2)"
                        : "transparent",
                    paddingRight: 2,
                  }}
                >
                  {isRenaming ? (
                    <input
                      autoFocus
                      value={draftName}
                      onChange={(e) => setDraftName(e.target.value)}
                      onBlur={commitRename}
                      onKeyDown={(e) => {
                        e.stopPropagation();
                        if (e.key === "Enter") commitRename();
                        if (e.key === "Escape") setEditingPageId(null);
                      }}
                      style={{
                        flex: 1,
                        height: 28,
                        padding: "2px 8px",
                        fontSize: 13,
                        borderRadius: 4,
                        border: "1px solid var(--tl-color-selected)",
                        background: "var(--tl-color-panel)",
                        color: "var(--tl-color-text)",
                        outline: "none",
                      }}
                    />
                  ) : (
                    <TldrawUiButton
                      type="menu"
                      isActive={page.id === currentPageId}
                      onClick={() => editor.setCurrentPage(page.id)}
                      onDoubleClick={() => startRename(page.id, page.name)}
                      style={{ flex: 1, justifyContent: "flex-start" }}
                    >
                      <TldrawUiButtonLabel>
                        {idx + 1}. {page.name}
                      </TldrawUiButtonLabel>
                    </TldrawUiButton>
                  )}

                  {!isReadonly && !isRenaming && (
                    <>
                      <TldrawUiButton
                        type="icon"
                        title="Rename slide"
                        onClick={(e) => {
                          e.stopPropagation();
                          startRename(page.id, page.name);
                        }}
                      >
                        <TldrawUiButtonIcon icon="edit" />
                      </TldrawUiButton>

                      <TldrawUiButton
                        type="icon"
                        title="Move slide up"
                        disabled={idx === 0}
                        onClick={(e) => {
                          e.stopPropagation();
                          moveSlide(idx, idx - 1);
                        }}
                      >
                        <span style={{ fontSize: 12 }}>↑</span>
                      </TldrawUiButton>

                      <TldrawUiButton
                        type="icon"
                        title="Move slide down"
                        disabled={idx === pages.length - 1}
                        onClick={(e) => {
                          e.stopPropagation();
                          moveSlide(idx, idx + 1);
                        }}
                      >
                        <span style={{ fontSize: 12 }}>↓</span>
                      </TldrawUiButton>
                    </>
                  )}
                </div>
              );
            })}

            {!isReadonly && (
              <>
                <hr
                  style={{
                    border: 0,
                    borderTop: "1px solid var(--tl-color-divider)",
                    margin: "4px 0",
                  }}
                />

                <TldrawUiButton type="menu" onClick={addSlide}>
                  <TldrawUiButtonIcon icon="plus" />
                  <TldrawUiButtonLabel>New Slide</TldrawUiButtonLabel>
                </TldrawUiButton>

                <TldrawUiButton
                  type="menu"
                  disabled={pages.length <= 1}
                  onClick={deleteCurrentSlide}
                >
                  <TldrawUiButtonIcon icon="trash" />
                  <TldrawUiButtonLabel>Delete Slide</TldrawUiButtonLabel>
                </TldrawUiButton>
              </>
            )}
          </div>
        </TldrawUiPopoverContent>
      </TldrawUiPopover>
      {!isReadonly && (
        <>
          <TldrawUiButton type="icon" title="Add new slide" onClick={addSlide}>
            <TldrawUiButtonIcon icon="slide-add" />
          </TldrawUiButton>
          <SlideBackgroundMenu />
          <KahootMenu />
        </>
      )}
      {allowGeneratePDF && (
        <TldrawUiButton
          type="normal"
          title="PDF version"
          onClick={() => {
            exportSlidesToPdf(editor, {
              defaultBackground,
            });
          }}
        >
          <TldrawUiButtonIcon icon="pdf" />
        </TldrawUiButton>
      )}
      {allowPresentSlides && (
        <TldrawUiButton
          type="normal"
          title="Present slideshow"
          onClick={() => {
            editor.updateInstanceState({ isFocusMode: true });
          }}
        >
          <TldrawUiButtonIcon icon="play" />
        </TldrawUiButton>
      )}
    </div>
  );
}
