import { useEditor, useValue } from "@draw-editor/core";
import { startPageDrag } from "../../utilities/start-drag";
import { CloseBadge } from "./close-badge";
import { useInstruments } from "./provider";
import { RotateHandle } from "./rotate-handler";
import { PX_PER_MM } from "../../constants";
import { useConfig } from "../../config";

export function SetSquare() {
  const editor = useEditor();
  const isDarkMode = useValue("isDarkMode", () => editor.user.getIsDarkMode(), [
    editor,
  ]);
  const isReadonly = useValue("isReadonly", () => editor.getIsReadonly(), [
    editor,
  ]);
  const { showInstrumentsOnReadonly } = useConfig();
  const { setSquare, setSetSquare } = useInstruments();

  const fg = isDarkMode ? "#f4f4f5" : "#18181b";
  const muted = isDarkMode ? "#a1a1aa" : "#52525b";

  if (!setSquare) return null;

  const { x, y, w, rotation, variant } = setSquare;
  const h = variant === "45-45-90" ? w : Math.round(w * Math.sqrt(3));
  const cmTick = Math.max(14, w * 0.045);
  const fontSize = Math.max(11, Math.min(18, w * 0.032));
  if (isReadonly && !showInstrumentsOnReadonly) return null;

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        transform: `translate(${x}px, ${y}px) rotate(${rotation}deg)`,
        transformOrigin: `0px ${h}px`,
        pointerEvents: "none",
      }}
    >
      <svg width={w} height={h} style={{ overflow: "visible" }}>
        <g
          onPointerDown={
            isReadonly
              ? undefined
              : (e) => {
                  const startX = x;
                  const startY = y;
                  startPageDrag(editor, e, (dx, dy) => {
                    setSetSquare((prev) =>
                      prev ? { ...prev, x: startX + dx, y: startY + dy } : null,
                    );
                  });
                }
          }
          onDoubleClick={
            isReadonly
              ? undefined
              : () =>
                  setSetSquare((prev) =>
                    prev
                      ? {
                          ...prev,
                          variant:
                            prev.variant === "45-45-90"
                              ? "30-60-90"
                              : "45-45-90",
                        }
                      : null,
                  )
          }
          style={{
            pointerEvents: isReadonly ? "none" : "all",
            cursor: isReadonly ? undefined : "move",
          }}
        >
          <path
            d={`M 0 0 L 0 ${h} L ${w} ${h} Z`}
            fill={
              isDarkMode
                ? "rgba(39, 39, 42, 0.82)"
                : "rgba(209, 250, 229, 0.84)"
            }
            stroke={
              isDarkMode ? "rgba(255,255,255,0.35)" : "rgba(5, 150, 105, 0.6)"
            }
            strokeWidth={1.5}
          />
          {Array.from({ length: Math.floor(w / PX_PER_MM) + 1 }, (_, mm) => {
            const tx = mm * PX_PER_MM;
            const isCm = mm % 10 === 0;
            return (
              <g key={mm}>
                <line
                  x1={tx}
                  y1={h}
                  x2={tx}
                  y2={h - (isCm ? cmTick : cmTick * 0.45)}
                  stroke={fg}
                  strokeWidth={isCm ? 1.5 : 0.8}
                />
                {isCm && mm > 0 && tx < w - 28 && (
                  <text
                    x={tx}
                    y={h - cmTick - 4}
                    fontSize={fontSize}
                    fontWeight={600}
                    textAnchor="middle"
                    fill={fg}
                  >
                    {mm / 10}
                  </text>
                )}
              </g>
            );
          })}

          <text
            x={w * 0.25}
            y={h * 0.72}
            fontSize={fontSize}
            fontFamily="monospace"
            fontWeight={600}
            fill={muted}
          >
            {variant}
          </text>
        </g>

        {!isReadonly && (
          <>
            <RotateHandle
              x={w + 22}
              y={h}
              onPointerDown={(e) => {
                const pivotX = x;
                const pivotY = y + h;
                startPageDrag(editor, e, (_dx, _dy, pt, shift) => {
                  let deg =
                    (Math.atan2(pt.y - pivotY, pt.x - pivotX) * 180) / Math.PI;
                  if (shift) deg = Math.round(deg / 15) * 15;
                  setSetSquare((prev) =>
                    prev ? { ...prev, rotation: deg } : null,
                  );
                });
              }}
            />

            <CloseBadge x={16} y={24} onClose={() => setSetSquare(null)} />
          </>
        )}
      </svg>
    </div>
  );
}
