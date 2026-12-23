import { CloseBadge } from "./close-badge";
import { RotateHandle } from "./rotate-handler";
import { startPageDrag } from "../../utilities/start-drag";
import { useInstruments } from "./provider";
import { useEditor, useValue } from "@draw-editor/core";
import { useConfig } from "../../config";

export function Protractor() {
  const editor = useEditor();
  const isDarkMode = useValue("isDarkMode", () => editor.user.getIsDarkMode(), [
    editor,
  ]);
  const isReadonly = useValue("isReadonly", () => editor.getIsReadonly(), [
    editor,
  ]);

  const { showInstrumentsOnReadonly } = useConfig();
  const { protractor, setProtractor } = useInstruments();
  if (!protractor) return null;
  const { cx, cy, r, rotation, armAngle } = protractor;
  const w = r * 2;
  const h = r;
  const armRad = (armAngle * Math.PI) / 180;
  const armX = r + (r - 6) * Math.cos(armRad);
  const armY = h - (r - 6) * Math.sin(armRad);
  const degreeFontSize = Math.max(10, Math.min(18, r * 0.055));

  const fg = isDarkMode ? "#f4f4f5" : "#18181b";
  const muted = isDarkMode ? "#a1a1aa" : "#52525b";
  if (isReadonly && !showInstrumentsOnReadonly) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        transform: `translate(${cx - r}px, ${cy - h}px) rotate(${rotation}deg)`,
        transformOrigin: `${r}px ${h}px`,
        pointerEvents: "none",
      }}
    >
      <svg width={w} height={h} style={{ overflow: "visible" }}>
        <g
          onPointerDown={
            isReadonly
              ? undefined
              : (e) => {
                  const startCx = cx;
                  const startCy = cy;
                  startPageDrag(editor, e, (dx, dy) => {
                    setProtractor((prev) =>
                      prev
                        ? { ...prev, cx: startCx + dx, cy: startCy + dy }
                        : null,
                    );
                  });
                }
          }
          style={{
            pointerEvents: isReadonly ? "none" : "all",
            cursor: isReadonly ? undefined : "move",
          }}
        >
          <path
            d={`M 0 ${h} A ${r} ${r} 0 0 1 ${w} ${h} Z`}
            fill={
              isDarkMode
                ? "rgba(39, 39, 42, 0.82)"
                : "rgba(224, 242, 254, 0.84)"
            }
            stroke={
              isDarkMode ? "rgba(255,255,255,0.35)" : "rgba(2, 132, 199, 0.6)"
            }
            strokeWidth={1.5}
          />
          {Array.from({ length: 181 }, (_, deg) => {
            const rad = (deg * Math.PI) / 180;
            const isTen = deg % 10 === 0;
            const isFive = deg % 5 === 0 && !isTen;
            const innerR = isTen ? r - 18 : isFive ? r - 12 : r - 7;

            return (
              <g key={deg}>
                <line
                  x1={r + (r - 2) * Math.cos(Math.PI + rad)}
                  y1={h + (r - 2) * Math.sin(Math.PI + rad)}
                  x2={r + innerR * Math.cos(Math.PI + rad)}
                  y2={h + innerR * Math.sin(Math.PI + rad)}
                  stroke={fg}
                  strokeWidth={isTen ? 1.5 : 0.8}
                />
                {isTen && deg > 0 && deg < 180 && (
                  <text
                    x={r + (r - 30) * Math.cos(Math.PI + rad)}
                    y={h + (r - 30) * Math.sin(Math.PI + rad)}
                    fontSize={degreeFontSize}
                    fontWeight={600}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill={muted}
                  >
                    {180 - deg}°
                  </text>
                )}
              </g>
            );
          })}

          <text
            x={r}
            y={h - r * 0.45}
            fontSize={Math.max(12, r * 0.065)}
            fontFamily="monospace"
            fontWeight={700}
            textAnchor="middle"
            fill={fg}
          >
            ∠ {armAngle.toFixed(1)}°
          </text>
        </g>

        {/* Draggable angle arm */}
        <g
          onPointerDown={
            isReadonly
              ? undefined
              : (e) => {
                  const rotRad = (rotation * Math.PI) / 180;
                  startPageDrag(editor, e, (_dx, _dy, pt, shift) => {
                    const vx = pt.x - cx;
                    const vy = pt.y - cy;
                    const lx = vx * Math.cos(-rotRad) - vy * Math.sin(-rotRad);
                    const ly = vx * Math.sin(-rotRad) + vy * Math.cos(-rotRad);
                    let deg = (Math.atan2(-ly, lx) * 180) / Math.PI;
                    if (deg < -90) deg = 180;
                    else if (deg < 0) deg = 0;
                    deg = shift
                      ? Math.round(deg / 5) * 5
                      : Math.round(deg * 10) / 10;
                    setProtractor((prev) =>
                      prev ? { ...prev, armAngle: deg } : null,
                    );
                  });
                }
          }
          style={{
            pointerEvents: isReadonly ? "none" : "all",
            cursor: isReadonly ? undefined : "grab",
          }}
        >
          <line
            x1={r}
            y1={h}
            x2={armX}
            y2={armY}
            stroke="transparent"
            strokeWidth={16}
          />
          <line
            x1={r}
            y1={h}
            x2={armX}
            y2={armY}
            stroke="#ef4444"
            strokeWidth={2.5}
          />
          <circle
            cx={r + (r - 22) * Math.cos(armRad)}
            cy={h - (r - 22) * Math.sin(armRad)}
            r={8}
            fill="#ef4444"
            stroke="#ffffff"
            strokeWidth={2}
          />
        </g>

        {!isReadonly && (
          <>
            {/* Rotate knob on right baseline */}
            <RotateHandle
              x={w + 22}
              y={h}
              onPointerDown={(e) => {
                startPageDrag(editor, e, (_dx, _dy, pt, shift) => {
                  let deg = (Math.atan2(pt.y - cy, pt.x - cx) * 180) / Math.PI;
                  if (shift) deg = Math.round(deg / 15) * 15;
                  setProtractor((prev) =>
                    prev ? { ...prev, rotation: deg } : null,
                  );
                });
              }}
            />

            <CloseBadge x={r} y={-18} onClose={() => setProtractor(null)} />
          </>
        )}
      </svg>
    </div>
  );
}
