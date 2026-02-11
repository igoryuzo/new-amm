"use client";

import { scaleX, scaleY } from "@/lib/chart-utils";

interface Props {
  x: number;
  y: number;
  isDragging: boolean;
  handlers: {
    onPointerDown: (e: React.PointerEvent) => void;
    onPointerMove: (e: React.PointerEvent) => void;
    onPointerUp: () => void;
  };
}

export function DraggablePoint({ x, y, isDragging, handlers }: Props) {
  const sx = scaleX(x);
  const sy = scaleY(y);

  return (
    <g style={{ cursor: isDragging ? "grabbing" : "grab" }}>
      {/* Larger invisible hit target */}
      <circle
        cx={sx}
        cy={sy}
        r={20}
        fill="transparent"
        {...handlers}
      />
      {/* Glow */}
      <circle
        cx={sx}
        cy={sy}
        r={isDragging ? 14 : 10}
        fill="#d4a843"
        opacity={0.2}
      />
      {/* Main point */}
      <circle
        cx={sx}
        cy={sy}
        r={isDragging ? 8 : 6}
        fill="#c49a38"
        stroke="#6b4f2e"
        strokeWidth={2}
        style={{ transition: isDragging ? "none" : "r 0.15s ease" }}
      />
    </g>
  );
}
