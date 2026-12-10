import { useEffect, useState } from "react";
import { TEMP_ARC_FADE_MS } from "../../constants";
import { useInstruments } from "./provider";

export function TempArcs() {
  const { tempArcs, setTempArcs } = useInstruments();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (tempArcs.length === 0) return;

    const timer = window.setInterval(() => {
      const currentTime = Date.now();
      setNow(currentTime);
      setTempArcs((prev) =>
        prev.filter(
          (a) => !a.releasedAt || currentTime - a.releasedAt < TEMP_ARC_FADE_MS,
        ),
      );
    }, 50);

    return () => window.clearInterval(timer);
  }, [tempArcs.length]);

  if (!tempArcs.length) return null;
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
      {tempArcs.map((arc) => {
        const absSweep = Math.abs(arc.sweepAngle);
        if (absSweep < 0.5) return null;
        const d =
          absSweep >= 358
            ? `M ${arc.cx - arc.r} ${arc.cy} A ${arc.r} ${arc.r} 0 1 0 ${arc.cx + arc.r} ${arc.cy} A ${arc.r} ${arc.r} 0 1 0 ${arc.cx - arc.r} ${arc.cy}`
            : (() => {
                const sRad = (arc.startAngle * Math.PI) / 180;
                const eRad =
                  ((arc.startAngle + arc.sweepAngle) * Math.PI) / 180;
                const sx = arc.cx + arc.r * Math.cos(sRad);
                const sy = arc.cy + arc.r * Math.sin(sRad);
                const ex = arc.cx + arc.r * Math.cos(eRad);
                const ey = arc.cy + arc.r * Math.sin(eRad);
                return `M ${sx} ${sy} A ${arc.r} ${arc.r} 0 ${absSweep > 180 ? 1 : 0} ${arc.sweepAngle >= 0 ? 1 : 0} ${ex} ${ey}`;
              })();
        const opacity = arc.releasedAt
          ? Math.max(0, 1 - (now - arc.releasedAt) / TEMP_ARC_FADE_MS)
          : 1;

        return (
          <path
            key={arc.id}
            d={d}
            fill="none"
            stroke="#ef4444"
            strokeWidth={3}
            strokeLinecap="round"
            opacity={opacity}
          />
        );
      })}
    </svg>
  );
}
