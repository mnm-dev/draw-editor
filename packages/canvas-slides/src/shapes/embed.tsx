import {
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  DEFAULT_EMBED_DEFINITIONS,
  EmbedShapeUtil,
  HTMLContainer,
  TldrawUiButton,
  embedShapePermissionDefaults,
  useIsEditing,
  useSvgExportContext,
  useValue,
  type Editor,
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

function markPointerInteraction(editor: Editor, event: ReactPointerEvent) {
  editor.markEventAsHandled(event.nativeEvent);
  event.stopPropagation();
}

function KahootLogo({ width }: { width: number }) {
  return (
    <svg
      role="img"
      aria-label="Kahoot!"
      viewBox="0 0 94 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{
        display: "block",
        width,
        height: "auto",
        color: "#ffffff",
        filter: "drop-shadow(0 2px 6px rgba(0, 0, 0, 0.18))",
      }}
    >
      <path
        d="M58.7929 19.0527L57.2284 20.001L55.6415 18.8779L56.3915 17.0889H58.1337L58.7929 19.0527ZM49.6308 2.60742L49.5956 6.40137L52.496 6.59473V8.43652L49.663 8.59766L49.9003 14.2041C49.9003 14.2041 49.906 14.6425 50.7929 14.6426C51.6729 14.6426 52.4837 14.1559 52.496 14.1484V17.0078C52.5344 17.8715 51.3379 18.2406 51.3232 18.2451C47.4486 18.8412 47.7333 16.2363 47.7333 16.2363L47.6073 8.99707H45.788L45.3534 5.9541L47.6103 6.0332L47.6132 1.75977L49.6308 2.60742ZM5.29971 8.84473L10.4071 3.85449L13.0351 4.87695L9.32217 9.04883L11.7841 18.1367H9.11319L7.14249 11.1738L5.28214 13.0205L5.30753 18.1367L2.28214 18.0264V3.40039L5.30753 2.61426L5.29971 8.84473ZM12.3925 6.65723C12.4387 6.63617 17.5658 4.33479 18.1786 8.51758L18.1044 17.5459L14.1786 17.5449C14.1786 17.5449 12.4556 17.6121 11.9257 15.665C11.9159 15.6281 10.6206 10.7006 15.8358 9.76367L15.8495 8.55566C15.8495 8.55566 14.8572 7.46968 13.1005 8.55078L12.3925 6.65723ZM41.1425 7.25879C43.5832 7.30205 45.6823 9.4006 45.83 11.9453C45.9776 14.4895 43.9988 16.7633 41.4101 17.0244C38.8211 17.2853 36.7226 15.1877 36.7226 12.3389C36.7226 9.4899 38.7015 7.2151 41.1425 7.25879ZM21.3329 6.56055C24.1442 5.65099 25.6502 5.66069 26.0282 9.84375L27.0273 17.0049H24.371L24.1972 12.8633L23.9501 9.91797C23.8883 7.85274 22.0495 8.37667 21.4931 8.62598L21.6405 17.0049L19.1024 16.916L18.6894 0.699219L21.2753 0L21.3329 6.56055ZM31.83 6.99902C34.2708 6.95563 36.2499 9.23027 36.2499 12.0791C36.2497 14.928 34.1513 17.0256 31.5624 16.7646C28.9736 16.5037 26.9948 14.2293 27.1425 11.6846C27.2905 9.1402 29.3892 7.04274 31.83 6.99902ZM59.6171 2.64355L57.5536 16.0742L54.2704 1.60059L59.6171 2.64355ZM15.9023 11.7764C13.769 11.4624 13.7228 14.378 13.7226 14.3945C13.9316 16.2897 15.831 15.8184 15.831 15.8184L15.9023 11.7764ZM41.2802 9.35547C40.0148 9.32853 39.249 10.8009 39.3935 12.5225C39.504 13.8405 40.3103 14.5588 40.8398 14.6221C42.182 14.7824 43.3243 13.5391 43.248 11.9561C43.1713 10.3726 42.5466 9.38256 41.2802 9.35547ZM31.6923 9.0957C30.426 9.12267 29.8017 10.1129 29.7255 11.6963C29.6487 13.2792 30.7911 14.5228 32.1337 14.3623C32.6632 14.2988 33.4687 13.5805 33.579 12.2627C33.7237 10.5411 32.958 9.06861 31.6923 9.0957Z"
        fill="currentColor"
      />
      <path
        d="M90.2312 19.2568L62.3708 18.8877L63.4226 4.20996L90.5945 3.76758L90.2312 19.2568ZM71.0242 6.51465C70.1771 6.5147 69.3971 6.64118 68.6863 6.89355C67.9854 7.13662 67.3761 7.48735 66.8601 7.94531C66.3442 8.40331 65.9452 8.94611 65.6628 9.57227C65.3806 10.1985 65.239 10.8904 65.239 11.6475C65.239 12.4045 65.3805 13.0964 65.6628 13.7227C65.9452 14.3488 66.3393 14.8916 66.8455 15.3496C67.3615 15.8076 67.9657 16.1636 68.657 16.416C69.358 16.659 70.1233 16.7802 70.9509 16.7803C71.7005 16.7802 72.475 16.6729 73.2732 16.458C73.9718 16.2699 74.6042 16.01 75.1687 15.6787L75.406 15.5322V11.3809H72.4119V13.8711C72.3723 13.8869 72.3337 13.9051 72.2947 13.9189C71.9248 14.0404 71.5444 14.1016 71.155 14.1016C70.7852 14.1015 70.4489 14.0457 70.1472 13.9336C69.8552 13.8121 69.6016 13.6437 69.3875 13.4287C69.1733 13.2137 69.0082 12.9563 68.8914 12.6572C68.7745 12.3488 68.7156 12.012 68.7156 11.6475C68.7156 11.2644 68.7746 10.9231 68.8914 10.624C69.0081 10.3251 69.1734 10.0675 69.3875 9.85254C69.6016 9.63763 69.8602 9.47351 70.1619 9.36133C70.4733 9.24923 70.8194 9.19341 71.199 9.19336C71.6564 9.19336 72.0703 9.28692 72.4402 9.47363C72.8199 9.65122 73.1706 9.9183 73.4919 10.2734L75.698 8.4082C75.1819 7.80064 74.5247 7.33304 73.7263 7.00586C72.9377 6.67878 72.0367 6.5147 71.0242 6.51465ZM82.2361 6.51465C81.4085 6.5147 80.6383 6.64118 79.9275 6.89355C79.2267 7.14595 78.6182 7.50642 78.1023 7.97363C77.5863 8.43166 77.1815 8.97437 76.8894 9.60059C76.6072 10.2174 76.4656 10.8999 76.4656 11.6475C76.4656 12.3859 76.607 13.069 76.8894 13.6953C77.1815 14.3216 77.5863 14.8686 78.1023 15.3359C78.6182 15.7938 79.2268 16.149 79.9275 16.4014C80.6383 16.6537 81.4085 16.7802 82.2361 16.7803C83.0733 16.7803 83.8427 16.6536 84.5437 16.4014C85.2446 16.149 85.8538 15.7938 86.3699 15.3359C86.8859 14.8686 87.2857 14.3215 87.5681 13.6953C87.8602 13.069 88.0056 12.3859 88.0056 11.6475C88.0056 10.8998 87.8601 10.2175 87.5681 9.60059C87.2857 8.97421 86.886 8.43173 86.3699 7.97363C85.8538 7.50624 85.2448 7.14596 84.5437 6.89355C83.8427 6.6413 83.0733 6.51466 82.2361 6.51465ZM82.2361 9.19336C82.5571 9.19337 82.8543 9.24937 83.1267 9.36133C83.409 9.47347 83.6527 9.63765 83.8572 9.85254C84.0714 10.0582 84.2374 10.3155 84.3542 10.624C84.471 10.9231 84.529 11.2643 84.5291 11.6475C84.529 12.0307 84.4711 12.3771 84.3542 12.6855C84.2374 12.9845 84.0713 13.2421 83.8572 13.457C83.6528 13.6624 83.4088 13.8215 83.1267 13.9336C82.8543 14.0455 82.5571 14.1016 82.2361 14.1016C81.9149 14.1015 81.6121 14.0457 81.3298 13.9336C81.0576 13.8215 80.8143 13.6623 80.6003 13.457C80.3959 13.2421 80.2348 12.9846 80.1179 12.6855C80.0011 12.3771 79.9422 12.0307 79.9421 11.6475C79.9422 11.2644 80.0012 10.923 80.1179 10.624C80.2347 10.3157 80.396 10.0582 80.6003 9.85254C80.8143 9.63783 81.0576 9.47347 81.3298 9.36133C81.6121 9.2492 81.9149 9.19341 82.2361 9.19336Z"
        fill="currentColor"
      />
    </svg>
  );
}

function KahootCard({
  editor,
  shape,
  link,
  showAction = false,
}: {
  editor: Editor;
  shape: TLEmbedShape;
  link: KahootLink | undefined;
  showAction?: boolean;
}) {
  const width = shape.props.w;
  const minDimension = Math.min(width, shape.props.h);
  const joinLink = link?.kind === "join" ? link : undefined;
  const challengeLink = link?.kind === "challenge" ? link : undefined;

  const logoWidth = Math.max(84, Math.min(width * 0.46, 210));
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
      <KahootLogo width={logoWidth} />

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
          draggable={false}
          onPointerDown={(event) => markPointerInteraction(editor, event)}
          onPointerUp={(event) => markPointerInteraction(editor, event)}
          onClick={(event) => event.stopPropagation()}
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
      const { editingShapeId, hoveredShapeId } = editor.getCurrentPageState();

      if (editingShapeId && hoveredShapeId !== editingShapeId) {
        const editingShape = editor.getShape(editingShapeId);
        if (editingShape && editor.isShapeOfType(editingShape, "embed")) {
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
              onPointerDown={(event) => markPointerInteraction(editor, event)}
              onPointerUp={(event) => markPointerInteraction(editor, event)}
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
              draggable={false}
              onPointerDown={(event) => markPointerInteraction(editor, event)}
              onPointerUp={(event) => markPointerInteraction(editor, event)}
              onClick={(event) => event.stopPropagation()}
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
            draggable={false}
            onPointerDown={(event) => markPointerInteraction(editor, event)}
            onPointerUp={(event) => markPointerInteraction(editor, event)}
            onClick={(event) => event.stopPropagation()}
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
            onPointerDown={(event) => markPointerInteraction(editor, event)}
            onPointerUp={(event) => markPointerInteraction(editor, event)}
            onWheel={(event) => {
              editor.markEventAsHandled(event.nativeEvent);
              event.stopPropagation();
            }}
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
  const isReadonly = useValue("isReadonly", () => editor.getIsReadonly(), [
    editor,
  ]);
  const link = parseKahootUrl(shape.props.url);

  if (svgExport) {
    return (
      <HTMLContainer className="tl-embed-container" id={shape.id}>
        <KahootCard editor={editor} shape={shape} link={link} />
      </HTMLContainer>
    );
  }

  if (isReadonly) {
    return (
      <HTMLContainer className="tl-embed-container" id={shape.id}>
        <KahootCard editor={editor} shape={shape} link={link} showAction />
      </HTMLContainer>
    );
  }

  if (!link) {
    return (
      <HTMLContainer className="tl-embed-container" id={shape.id}>
        <KahootCard editor={editor} shape={shape} link={undefined} />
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
