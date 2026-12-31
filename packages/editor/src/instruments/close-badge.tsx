export function CloseBadge({
  x,
  y,
  onClose,
}: {
  x: number;
  y: number;
  onClose: () => void;
}) {
  return (
    <g
      onPointerDown={(e) => {
        e.stopPropagation();
        onClose();
      }}
      style={{ pointerEvents: "all", cursor: "pointer" }}
    >
      <circle cx={x} cy={y} r={16} fill="transparent" />
      <circle
        cx={x}
        cy={y}
        r={11}
        fill="#ef4444"
        stroke="#ffffff"
        strokeWidth={1.75}
      />
      <line
        x1={x - 3.5}
        y1={y - 3.5}
        x2={x + 3.5}
        y2={y + 3.5}
        stroke="#ffffff"
        strokeWidth={2}
        strokeLinecap="round"
      />
      <line
        x1={x + 3.5}
        y1={y - 3.5}
        x2={x - 3.5}
        y2={y + 3.5}
        stroke="#ffffff"
        strokeWidth={2}
        strokeLinecap="round"
      />
    </g>
  );
}
