import {
  createShapeId,
  DefaultColorStyle,
  DefaultDashStyle,
  useEditor,
  useValue,
} from "@draw-editor/core";
import { PX_PER_CM } from "../../constants";
import { CloseBadge } from "./close-badge";
import { useInstruments } from "./provider";
import { startPageDrag } from "../../utilities/start-drag";

export function Compass() {
  const editor = useEditor();
  const isDarkMode = useValue("isDarkMode", () => editor.user.getIsDarkMode(), [
    editor,
  ]);
  const { compass, setCompass, setTempArcs } = useInstruments();

  const fg = isDarkMode ? "#f4f4f5" : "#18181b";
  const muted = isDarkMode ? "#a1a1aa" : "#52525b";

  if (!compass) return null;
  const { cx, cy, radius, armAngle } = compass;
  const rad = (armAngle * Math.PI) / 180;
  const px = cx + radius * Math.cos(rad);
  const py = cy + radius * Math.sin(rad);
  const collarX = cx + radius * 0.55 * Math.cos(rad);
  const collarY = cy + radius * 0.55 * Math.sin(rad);
  const apexX = (cx + px) / 2;
  const apexY = Math.min(cy, py) - Math.max(85, radius * 0.65);

  return (
    <svg
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        overflow: "visible",
        pointerEvents: "none",
      }}
    >
      <circle
        cx={cx}
        cy={cy}
        r={radius}
        fill="none"
        stroke={isDarkMode ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.16)"}
        strokeWidth={1.2}
        strokeDasharray="4 4"
      />
      <line
        x1={cx}
        y1={cy}
        x2={px}
        y2={py}
        stroke="#3b82f6"
        strokeWidth={1.5}
        strokeDasharray="3 3"
      />

      <g
        onPointerDown={(e) => {
          const startCx = cx;
          const startCy = cy;
          startPageDrag(editor, e, (dx, dy) => {
            setCompass((prev) =>
              prev ? { ...prev, cx: startCx + dx, cy: startCy + dy } : null,
            );
          });
        }}
        style={{ pointerEvents: "all", cursor: "move" }}
      >
        <polygon
          points={`${apexX},${apexY} ${cx},${cy} ${px},${py}`}
          fill="transparent"
        />
        <line
          x1={apexX}
          y1={apexY}
          x2={cx}
          y2={cy}
          stroke={muted}
          strokeWidth={4}
          strokeLinecap="round"
        />
        <line
          x1={apexX}
          y1={apexY}
          x2={px}
          y2={py}
          stroke={muted}
          strokeWidth={4}
          strokeLinecap="round"
        />
        <circle cx={apexX} cy={apexY} r={8} fill={fg} />
        <circle cx={cx} cy={cy} r={14} fill="transparent" />
        <circle
          cx={cx}
          cy={cy}
          r={5}
          fill="#ef4444"
          stroke="#ffffff"
          strokeWidth={1.5}
        />
      </g>

      <g
        onPointerDown={(e) => {
          startPageDrag(editor, e, (_dx, _dy, pt, shift) => {
            let nextR = Math.hypot(pt.x - cx, pt.y - cy);
            if (shift) nextR = Math.round(nextR / 10) * 10;
            nextR = Math.min(Math.max(nextR, 30), 480);
            setCompass((prev) =>
              prev ? { ...prev, radius: Math.round(nextR) } : null,
            );
          });
        }}
        style={{ pointerEvents: "all", cursor: "ew-resize" }}
      >
        <circle cx={collarX} cy={collarY} r={15} fill="transparent" />
        <circle
          cx={collarX}
          cy={collarY}
          r={7}
          fill="#3b82f6"
          stroke="#ffffff"
          strokeWidth={2}
        />
      </g>

      <g
        onPointerDown={(e) => {
          const isReadonly = editor.getInstanceState().isReadonly;
          const startAngle = armAngle;
          let prevAngle = armAngle;
          let sweep = 0;
          const arcId = createShapeId();

          if (!isReadonly) {
            editor.createShape({
              id: arcId,
              type: "compass-arc",
              x: 0,
              y: 0,
              props: {
                cx,
                cy,
                r: radius,
                startAngle,
                sweepAngle: 0,
                color: editor.getStyleForNextShape(DefaultColorStyle),
                dash: editor.getStyleForNextShape(DefaultDashStyle),
              },
            });
            const created = editor.getShape(arcId);
            console.log({
              created,
              cx,
              cy,
              r: radius,
              startAngle,
              sweepAngle: 0,
            });
          } else {
            setTempArcs((prev) => [
              ...prev,
              {
                id: arcId,
                cx,
                cy,
                r: radius,
                startAngle,
                sweepAngle: 0,
              },
            ]);
          }

          startPageDrag(
            editor,
            e,
            (_dx, _dy, pt, shift) => {
              let cur = (Math.atan2(pt.y - cy, pt.x - cx) * 180) / Math.PI;
              if (shift) cur = Math.round(cur / 5) * 5;
              let delta = cur - prevAngle;
              if (delta > 180) delta -= 360;
              if (delta < -180) delta += 360;
              sweep = Math.max(-360, Math.min(360, sweep + delta));
              prevAngle = cur;

              setCompass((prev) => (prev ? { ...prev, armAngle: cur } : null));
              if (!isReadonly) {
                editor.updateShape({
                  id: arcId,
                  type: "compass-arc",
                  props: { sweepAngle: sweep },
                });
              } else {
                setTempArcs((prev) =>
                  prev.map((a) =>
                    a.id === arcId ? { ...a, sweepAngle: sweep } : a,
                  ),
                );
              }
            },
            () => {
              if (Math.abs(sweep) < 1) {
                if (!isReadonly) editor.deleteShapes([arcId]);
                else setTempArcs((prev) => prev.filter((a) => a.id !== arcId));
              } else if (isReadonly) {
                setTempArcs((prev) =>
                  prev.map((a) =>
                    a.id === arcId ? { ...a, releasedAt: Date.now() } : a,
                  ),
                );
              }
            },
          );
        }}
        style={{ pointerEvents: "all", cursor: "crosshair" }}
      >
        <circle cx={px} cy={py} r={16} fill="transparent" />
        <circle
          cx={px}
          cy={py}
          r={8}
          fill="#ef4444"
          stroke="#ffffff"
          strokeWidth={2}
        />
      </g>

      <text
        x={cx}
        y={cy + 24}
        fontSize={13}
        fontFamily="monospace"
        fontWeight={700}
        textAnchor="middle"
        fill={fg}
      >
        r = {(radius / PX_PER_CM).toFixed(2)} cm
      </text>

      <CloseBadge
        x={apexX}
        y={apexY - 26}
        onClose={() => {
          setCompass(null);
          setTempArcs([]);
        }}
      />
    </svg>
  );
}
