export function RotateHandle({
  x,
  y,
  onPointerDown,
}: {
  x: number;
  y: number;
  onPointerDown: (e: React.PointerEvent) => void;
}) {
  return (
    <g
      onPointerDown={onPointerDown}
      style={{ pointerEvents: "all", cursor: "grab" }}
    >
      <circle cx={x} cy={y} r={16} fill="transparent" />
      <circle
        cx={x}
        cy={y}
        r={9}
        fill="#3b82f6"
        stroke="#ffffff"
        strokeWidth={2}
      />
    </g>
  );
}
