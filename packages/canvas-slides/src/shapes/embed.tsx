import { useState, type CSSProperties } from "react";
import {
  DEFAULT_EMBED_DEFINITIONS,
  EmbedShapeUtil,
  HTMLContainer,
  TldrawUiButton,
  embedShapePermissionDefaults,
  useIsEditing,
  useSvgExportContext,
  useValue,
  type TLEmbedDefinition,
  type TLEmbedShape,
  type TLEmbedShapePermissions,
} from "@draw-editor/core";
import {
  KAHOOT_BACKGROUND,
  KAHOOT_EMBED_DEFINITION,
  KAHOOT_EMBED_TYPE,
  KAHOOT_HOST_URL,
  parseKahootInput,
  parseKahootUrl,
  type KahootLink,
} from "../utilities/kahoot";

const EMBED_DEFINITIONS: readonly TLEmbedDefinition[] = [
  ...DEFAULT_EMBED_DEFINITIONS,
  KAHOOT_EMBED_DEFINITION,
];

const ConfiguredEmbedShapeUtil = EmbedShapeUtil.configure({
  embedDefinitions: EMBED_DEFINITIONS,
});

const OVERLAY_PILL_STYLE: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: 4,
  padding: "5px 9px",
  border: 0,
  borderRadius: 999,
  background: "rgba(18, 10, 35, 0.72)",
  color: "#ffffff",
  fontFamily: "system-ui, -apple-system, sans-serif",
  fontSize: 11,
  fontWeight: 600,
  lineHeight: 1,
  textDecoration: "none",
  whiteSpace: "nowrap",
  cursor: "pointer",
  pointerEvents: "auto",
  boxShadow: "0 1px 4px rgba(0, 0, 0, 0.25)",
  backdropFilter: "blur(6px)",
};

const LINK_INPUT_STYLE: CSSProperties = {
  height: 32,
  width: "100%",
  boxSizing: "border-box",
  padding: "0 10px",
  fontSize: 12,
  borderRadius: 6,
  border: "1px solid var(--tl-color-divider)",
  background: "var(--tl-color-background)",
  color: "var(--tl-color-text)",
  outline: "none",
  fontFamily: "inherit",
};

function getSandboxPermissions(permissions: TLEmbedShapePermissions) {
  return Object.entries(permissions)
    .filter(([, isEnabled]) => isEnabled)
    .map(([permission]) => permission)
    .join(" ");
}

function KahootCard({
  shape,
  link,
  showAction = false,
}: {
  shape: TLEmbedShape;
  link: KahootLink | undefined;
  showAction?: boolean;
}) {
  const width = shape.props.w;
  const minDimension = Math.min(width, shape.props.h);
  const joinLink = link?.kind === "join" ? link : undefined;
  const challengeLink = link?.kind === "challenge" ? link : undefined;

  const brandSize = Math.max(16, Math.min(width * 0.078, 42));
  const pinSize = Math.max(26, Math.min(width * 0.13, 76));
  const eyebrowSize = Math.max(8, Math.min(width * 0.021, 13));
  const bodySize = Math.max(9, Math.min(width * 0.024, 14));
  const buttonSize = Math.max(11, Math.min(width * 0.026, 15));
  const gap = Math.max(5, minDimension * 0.035);
  const padding = Math.max(9, minDimension * 0.055);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap,
        padding,
        borderRadius: 8,
        color: "#ffffff",
        background: KAHOOT_BACKGROUND,
        backgroundImage:
          "radial-gradient(circle at 18% 18%, rgba(255,255,255,0.18), transparent 42%), radial-gradient(circle at 82% 84%, rgba(0,0,0,0.22), transparent 48%)",
        fontFamily: "system-ui, -apple-system, sans-serif",
        textAlign: "center",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          fontSize: brandSize,
          fontWeight: 900,
          letterSpacing: "-0.02em",
          lineHeight: 1,
        }}
      >
        Kahoot!
      </div>

      {joinLink ? (
        <>
          <div
            style={{
              fontSize: eyebrowSize,
              fontWeight: 700,
              letterSpacing: "0.14em",
              opacity: 0.78,
            }}
          >
            JOIN THE GAME
          </div>
          <div
            style={{
              maxWidth: "100%",
              fontSize: pinSize,
              fontWeight: 900,
              letterSpacing: "0.08em",
              lineHeight: 1,
              fontVariantNumeric: "tabular-nums",
              textShadow: "0 2px 10px rgba(0, 0, 0, 0.2)",
            }}
          >
            {joinLink.pin}
          </div>
          <div
            style={{
              maxWidth: "30em",
              fontSize: bodySize,
              lineHeight: 1.35,
              opacity: 0.85,
            }}
          >
            At kahoot.it or in the Kahoot! app
          </div>
        </>
      ) : challengeLink ? (
        <>
          <div
            style={{
              fontSize: eyebrowSize,
              fontWeight: 700,
              letterSpacing: "0.14em",
              opacity: 0.78,
            }}
          >
            SELF-PACED CHALLENGE
          </div>
          <div
            style={{
              maxWidth: "30em",
              fontSize: bodySize,
              lineHeight: 1.35,
              opacity: 0.85,
            }}
          >
            Open the challenge and play at your own pace.
          </div>
        </>
      ) : (
        <div
          style={{
            maxWidth: "100%",
            fontSize: bodySize,
            lineHeight: 1.35,
            opacity: 0.82,
          }}
        >
          Open in Kahoot to play
        </div>
      )}

      {showAction && link ? (
        <a
          className="tl-kahoot-embed__cta"
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          title={
            joinLink
              ? "Join this Kahoot in a new tab"
              : "Open this Kahoot in a new tab"
          }
          onPointerDown={(event) => event.stopPropagation()}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            marginTop: Math.max(2, gap * 0.25),
            padding: "0.55em 1em",
            borderRadius: 999,
            background: "#ffffff",
            color: "#2b0f5b",
            fontFamily: "inherit",
            fontSize: buttonSize,
            fontWeight: 800,
            lineHeight: 1.1,
            textDecoration: "none",
            whiteSpace: "nowrap",
            pointerEvents: "auto",
            boxShadow: "0 4px 14px rgba(0, 0, 0, 0.22)",
          }}
        >
          Open in Kahoot ↗
        </a>
      ) : link ? (
        <div
          style={{
            fontSize: eyebrowSize,
            fontWeight: 600,
            letterSpacing: "0.02em",
            opacity: 0.66,
          }}
        >
          Open in Kahoot to play
        </div>
      ) : null}
    </div>
  );
}

function KahootModeratorEmbed({
  util,
  shape,
  link,
}: {
  util: SlidesEmbedShapeUtil;
  shape: TLEmbedShape;
  link: KahootLink;
}) {
  const editor = util.editor;
  const isEditing = useIsEditing(shape.id);
  const [isUpdatingLink, setIsUpdatingLink] = useState(false);
  const [draft, setDraft] = useState(
    link.kind === "join" ? link.pin : link.url,
  );
  const [error, setError] = useState<string | null>(null);

  const isHoveringWhileEditingSameShape = useValue(
    "is hovering",
    () => {
      const { editingShapeId, hoveredShapeId } =
        editor.getCurrentPageState();

      if (editingShapeId && hoveredShapeId !== editingShapeId) {
        const editingShape = editor.getShape(editingShapeId);
        if (
          editingShape &&
          editor.isShapeOfType(editingShape, "embed")
        ) {
          return true;
        }
      }

      return false;
    },
    [editor],
  );

  const isFocusMode = useValue(
    "isFocusMode",
    () => editor.getInstanceState().isFocusMode,
    [editor],
  );

  const isInteractive = isEditing || isHoveringWhileEditingSameShape;
  const sandbox = getSandboxPermissions({
    ...embedShapePermissionDefaults,
    ...(KAHOOT_EMBED_DEFINITION.overridePermissions ?? {}),
  });

  const openLinkEditor = () => {
    setDraft(link.kind === "join" ? link.pin : link.url);
    setError(null);
    setIsUpdatingLink(true);
  };

  const closeLinkEditor = () => {
    setIsUpdatingLink(false);
    setError(null);
  };

  const updateLink = () => {
    const parsed = parseKahootInput(draft);
    if (!parsed) {
      setError("Enter a valid Kahoot join link or game PIN.");
      return;
    }

    editor.updateShape<TLEmbedShape>({
      id: shape.id,
      type: "embed",
      props: { url: parsed.url },
    });

    setIsUpdatingLink(false);
    setError(null);
  };

  return (
    <HTMLContainer className="tl-embed-container" id={shape.id}>
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          borderRadius: 8,
          overflow: "hidden",
          background: KAHOOT_BACKGROUND,
          boxShadow:
            "0 2px 4px rgba(0, 0, 0, 0.16), 0 3px 6px rgba(0, 0, 0, 0.12)",
        }}
      >
        <iframe
          className="tl-embed"
          sandbox={sandbox}
          src={link.embedUrl}
          title={`Kahoot${link.kind === "join" ? ` — PIN ${link.pin}` : ""}`}
          width={shape.props.w}
          height={shape.props.h}
          draggable={false}
          frameBorder="0"
          referrerPolicy="strict-origin-when-cross-origin"
          tabIndex={isEditing ? 0 : -1}
          allowFullScreen
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            border: 0,
            pointerEvents: isInteractive ? "auto" : "none",
            zIndex: isInteractive ? 2 : -1,
            background: KAHOOT_BACKGROUND,
          }}
        />

        <div
          style={{
            position: "absolute",
            top: 8,
            left: 8,
            right: 8,
            zIndex: 3,
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "flex-end",
            gap: 6,
            pointerEvents: "none",
          }}
        >
          {!isFocusMode && (
            <button
              type="button"
              className="tl-kahoot-embed__open"
              title={
                link.kind === "join"
                  ? "Update the game PIN on this embed"
                  : "Update this Kahoot link"
              }
              style={OVERLAY_PILL_STYLE}
              onPointerDown={(event) => event.stopPropagation()}
              onClick={(event) => {
                event.stopPropagation();
                openLinkEditor();
              }}
            >
              {link.kind === "join" ? "Change PIN" : "Edit link"}
            </button>
          )}

          {!isFocusMode && (
            <a
              className="tl-kahoot-embed__open"
              href={KAHOOT_HOST_URL}
              target="_blank"
              rel="noopener noreferrer"
              title="Open the Kahoot host dashboard in a new tab"
              style={OVERLAY_PILL_STYLE}
              onPointerDown={(event) => event.stopPropagation()}
            >
              Host ↗
            </a>
          )}

          <a
            className="tl-kahoot-embed__open"
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            title="Open this Kahoot in a new tab"
            style={OVERLAY_PILL_STYLE}
            onPointerDown={(event) => event.stopPropagation()}
          >
            Open in Kahoot ↗
          </a>
        </div>

        {isUpdatingLink && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 4,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 12,
              background: "rgba(18, 10, 35, 0.62)",
              backdropFilter: "blur(4px)",
              pointerEvents: "auto",
              fontFamily: "system-ui, -apple-system, sans-serif",
            }}
            onPointerDown={(event) => event.stopPropagation()}
            onWheel={(event) => event.stopPropagation()}
          >
            <div
              style={{
                width: 330,
                maxWidth: "100%",
                boxSizing: "border-box",
                display: "flex",
                flexDirection: "column",
                gap: 9,
                padding: 12,
                borderRadius: 10,
                background: "var(--tl-color-panel)",
                color: "var(--tl-color-text)",
                boxShadow: "0 10px 30px rgba(0, 0, 0, 0.35)",
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <div style={{ fontSize: 12, fontWeight: 700 }}>
                  {link.kind === "join"
                    ? "Update game PIN"
                    : "Update Kahoot link"}
                </div>
                <div
                  style={{
                    fontSize: 10,
                    lineHeight: 1.4,
                    color: "var(--tl-color-text-3)",
                  }}
                >
                  Enter a new PIN or paste a Kahoot join / challenge link. The
                  embed stays in place and updates for everyone.
                </div>
              </div>

              <input
                autoFocus
                value={draft}
                placeholder={
                  link.kind === "join"
                    ? "Game PIN or link"
                    : "https://kahoot.it/challenge/..."
                }
                aria-label="Kahoot link or game PIN"
                spellCheck={false}
                autoComplete="off"
                onChange={(event) => {
                  setDraft(event.target.value);
                  if (error) setError(null);
                }}
                onKeyDown={(event) => {
                  event.stopPropagation();
                  if (event.key === "Enter") {
                    event.preventDefault();
                    updateLink();
                  } else if (event.key === "Escape") {
                    event.preventDefault();
                    closeLinkEditor();
                  }
                }}
                style={LINK_INPUT_STYLE}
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
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "flex-end",
                  gap: 6,
                  paddingTop: 2,
                }}
              >
                <TldrawUiButton
                  type="normal"
                  onClick={closeLinkEditor}
                  style={{ height: 28, padding: "0 10px", fontSize: 11 }}
                >
                  Cancel
                </TldrawUiButton>
                <TldrawUiButton
                  type="primary"
                  disabled={!draft.trim()}
                  onClick={updateLink}
                  style={{ height: 28, padding: "0 10px", fontSize: 11 }}
                >
                  Update
                </TldrawUiButton>
              </div>
            </div>
          </div>
        )}
      </div>
    </HTMLContainer>
  );
}

function KahootEmbedView({
  util,
  shape,
}: {
  util: SlidesEmbedShapeUtil;
  shape: TLEmbedShape;
}) {
  const editor = util.editor;
  const svgExport = useSvgExportContext();
  const isReadonly = useValue(
    "isReadonly",
    () => editor.getIsReadonly(),
    [editor],
  );
  const link = parseKahootUrl(shape.props.url);

  if (svgExport) {
    return (
      <HTMLContainer className="tl-embed-container" id={shape.id}>
        <KahootCard shape={shape} link={link} />
      </HTMLContainer>
    );
  }

  if (isReadonly) {
    return (
      <HTMLContainer className="tl-embed-container" id={shape.id}>
        <KahootCard shape={shape} link={link} showAction />
      </HTMLContainer>
    );
  }

  if (!link) {
    return (
      <HTMLContainer className="tl-embed-container" id={shape.id}>
        <KahootCard shape={shape} link={undefined} />
      </HTMLContainer>
    );
  }

  return <KahootModeratorEmbed util={util} shape={shape} link={link} />;
}

function DefaultEmbedView({
  util,
  shape,
}: {
  util: SlidesEmbedShapeUtil;
  shape: TLEmbedShape;
}) {
  return EmbedShapeUtil.prototype.component.call(util, shape);
}

function KahootAwareEmbed({
  util,
  shape,
}: {
  util: SlidesEmbedShapeUtil;
  shape: TLEmbedShape;
}) {
  const embedInfo = util.getEmbedDefinition(shape.props.url);

  if (embedInfo?.definition.type === KAHOOT_EMBED_TYPE) {
    return <KahootEmbedView util={util} shape={shape} />;
  }

  return <DefaultEmbedView util={util} shape={shape} />;
}

export class SlidesEmbedShapeUtil extends ConfiguredEmbedShapeUtil {
  override component(shape: TLEmbedShape) {
    return <KahootAwareEmbed util={this} shape={shape} />;
  }
}
