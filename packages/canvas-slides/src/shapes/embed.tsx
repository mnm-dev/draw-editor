import {
  DEFAULT_EMBED_DEFINITIONS,
  EmbedShapeUtil,
  HTMLContainer,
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

function getSandboxPermissions(permissions: TLEmbedShapePermissions) {
  return Object.entries(permissions)
    .filter(([, isEnabled]) => isEnabled)
    .map(([permission]) => permission)
    .join(" ");
}

function KahootPlaceholder({
  shape,
  link,
}: {
  shape: TLEmbedShape;
  link: KahootLink | undefined;
}) {
  const minDimension = Math.min(shape.props.w, shape.props.h);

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
        gap: Math.max(6, minDimension * 0.045),
        padding: Math.max(10, minDimension * 0.06),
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
          fontSize: Math.max(16, Math.min(shape.props.w * 0.09, 44)),
          fontWeight: 800,
          letterSpacing: "-0.02em",
          lineHeight: 1,
        }}
      >
        Kahoot!
      </div>

      {link?.pin && (
        <div
          style={{
            maxWidth: "100%",
            padding: "0.35em 0.7em",
            borderRadius: 999,
            background: "rgba(255,255,255,0.16)",
            fontSize: Math.max(11, Math.min(shape.props.w * 0.032, 18)),
            fontWeight: 700,
            letterSpacing: "0.04em",
            whiteSpace: "nowrap",
          }}
        >
          PIN {link.pin}
        </div>
      )}

      <div
        style={{
          maxWidth: "100%",
          fontSize: Math.max(9, Math.min(shape.props.w * 0.022, 14)),
          lineHeight: 1.35,
          opacity: 0.82,
          overflowWrap: "anywhere",
        }}
      >
        Open in Kahoot to play
      </div>
    </div>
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
  const isEditing = useIsEditing(shape.id);
  const { h, url } = shape.props;
  const link = parseKahootUrl(url);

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

  if (svgExport) {
    return (
      <HTMLContainer className="tl-embed-container" id={shape.id}>
        <KahootPlaceholder shape={shape} link={link} />
      </HTMLContainer>
    );
  }

  if (!link) {
    return (
      <HTMLContainer className="tl-embed-container" id={shape.id}>
        <KahootPlaceholder shape={shape} link={undefined} />
      </HTMLContainer>
    );
  }

  const isInteractive = isEditing || isHoveringWhileEditingSameShape;
  const sandbox = getSandboxPermissions({
    ...embedShapePermissionDefaults,
    ...(KAHOOT_EMBED_DEFINITION.overridePermissions ?? {}),
  });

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
          title={`Kahoot${link.pin ? ` — PIN ${link.pin}` : ""}`}
          width={shape.props.w}
          height={h}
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

        <a
          className="tl-kahoot-embed__open"
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          title="Open this Kahoot in a new tab"
          style={{
            position: "absolute",
            top: 8,
            right: 8,
            zIndex: 3,
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            padding: "5px 9px",
            borderRadius: 999,
            background: "rgba(18, 10, 35, 0.72)",
            color: "#ffffff",
            fontFamily: "system-ui, -apple-system, sans-serif",
            fontSize: 11,
            fontWeight: 600,
            lineHeight: 1,
            textDecoration: "none",
            pointerEvents: "auto",
            boxShadow: "0 1px 4px rgba(0, 0, 0, 0.25)",
            backdropFilter: "blur(6px)",
          }}
        >
          Open in Kahoot ↗
        </a>
      </div>
    </HTMLContainer>
  );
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
