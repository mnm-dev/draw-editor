import { useEditor, useValue } from "@draw-editor/core";
import { useInstruments } from "./provider";
import { startPageDrag } from "../../utilities/start-drag";
import { PX_PER_CM, PX_PER_MM } from "../../constants";
import { RotateHandle } from "./rotate-handler";
import { CloseBadge } from "./close-badge";
import { useConfig } from "../../config";

export function Ruler() {
  const editor = useEditor();
  const isDarkMode = useValue("isDarkMode", () => editor.user.getIsDarkMode(), [
    editor,
  ]);
  const isReadonly = useValue("isReadonly", () => editor.getIsReadonly(), [
    editor,
  ]);

  const { showInstrumentsOnReadonly } = useConfig();
  const { ruler, setRuler } = useInstruments();
  const fg = isDarkMode ? "#f4f4f5" : "#18181b";
  const muted = isDarkMode ? "#a1a1aa" : "#52525b";

  if (!ruler) return null;
  const { x, y, w, h, rotation } = ruler;
  const totalMm = Math.floor(w / PX_PER_MM);
  const cmFontSize = Math.max(11, Math.min(20, h * 0.16));
  const cmTickH = h * 0.3;
  if (isReadonly && !showInstrumentsOnReadonly) return null;

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        transform: `translate(${x}px, ${y}px) rotate(${rotation}deg)`,
        transformOrigin: "0 0",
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
                    setRuler((prev) =>
                      prev ? { ...prev, x: startX + dx, y: startY + dy } : null,
                    );
                  });
                }
          }
          style={{
            pointerEvents: isReadonly ? "none" : "all",
            cursor: isReadonly ? undefined : "move",
          }}
        >
          <rect
            width={w}
            height={h}
            rx={6}
            fill={
              isDarkMode
                ? "rgba(39, 39, 42, 0.88)"
                : "rgba(254, 249, 195, 0.90)"
            }
            stroke={
              isDarkMode ? "rgba(255,255,255,0.3)" : "rgba(161, 98, 7, 0.5)"
            }
            strokeWidth={1.5}
          />
          {Array.from({ length: totalMm + 1 }, (_, mm) => {
            const tx = mm * PX_PER_MM;
            const isCm = mm % 10 === 0;
            const isHalf = mm % 5 === 0 && !isCm;
            const th = isCm ? cmTickH : isHalf ? cmTickH * 0.65 : cmTickH * 0.4;
            return (
              <g key={mm}>
                <line
                  x1={tx}
                  y1={0}
                  x2={tx}
                  y2={th}
                  stroke={fg}
                  strokeWidth={isCm ? 1.6 : 0.9}
                />
                {isCm && mm > 0 && tx < w - 24 && (
                  <text
                    x={tx}
                    y={cmTickH + cmFontSize + 2}
                    fontSize={cmFontSize}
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
            x={12}
            y={h - 10}
            fontSize={12}
            fontFamily="monospace"
            fill={muted}
          >
            {(w / PX_PER_CM).toFixed(1)} cm ·{" "}
            {(((rotation % 360) + 360) % 360).toFixed(1)}°
          </text>
        </g>

        {!isReadonly && (
          <>
            {/* Resize width handle on right edge */}
            <g
              onPointerDown={(e) => {
                const startW = w;
                const rad = (rotation * Math.PI) / 180;
                startPageDrag(editor, e, (dx, dy) => {
                  const along = dx * Math.cos(rad) + dy * Math.sin(rad);
                  setRuler((prev) =>
                    prev
                      ? {
                          ...prev,
                          w: Math.max(200, Math.min(1600, startW + along)),
                        }
                      : null,
                  );
                });
              }}
              style={{ pointerEvents: "all", cursor: "ew-resize" }}
            >
              <rect
                x={w - 8}
                y={h / 2 - 14}
                width={16}
                height={28}
                rx={4}
                fill="#10b981"
                stroke="#ffffff"
                strokeWidth={1.5}
              />
            </g>

            {/* Rotate knob */}
            <RotateHandle
              x={w / 2}
              y={-22}
              onPointerDown={(e) => {
                startPageDrag(editor, e, (_dx, _dy, pt, shift) => {
                  let deg = (Math.atan2(pt.y - y, pt.x - x) * 180) / Math.PI;
                  if (shift) deg = Math.round(deg / 15) * 15;
                  setRuler((prev) =>
                    prev ? { ...prev, rotation: deg } : null,
                  );
                });
              }}
            />

            <CloseBadge x={w - 16} y={16} onClose={() => setRuler(null)} />
          </>
        )}
      </svg>
    </div>
  );
}
