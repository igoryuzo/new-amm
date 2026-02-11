"use client";

import { useCallback, useRef, useState } from "react";

interface UseDragOptions {
  onDrag: (svgX: number, svgY: number) => void;
  svgRef: React.RefObject<SVGSVGElement | null>;
}

export function useDrag({ onDrag, svgRef }: UseDragOptions) {
  const [isDragging, setIsDragging] = useState(false);
  const draggingRef = useRef(false);

  const getSvgPoint = useCallback(
    (clientX: number, clientY: number): { x: number; y: number } | null => {
      const svg = svgRef.current;
      if (!svg) return null;

      const ctm = svg.getScreenCTM();
      if (!ctm) return null;

      const inverse = ctm.inverse();
      const pt = svg.createSVGPoint();
      pt.x = clientX;
      pt.y = clientY;
      const svgPt = pt.matrixTransform(inverse);
      return { x: svgPt.x, y: svgPt.y };
    },
    [svgRef]
  );

  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      e.preventDefault();
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
      draggingRef.current = true;
      setIsDragging(true);

      const pt = getSvgPoint(e.clientX, e.clientY);
      if (pt) onDrag(pt.x, pt.y);
    },
    [getSvgPoint, onDrag]
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!draggingRef.current) return;
      const pt = getSvgPoint(e.clientX, e.clientY);
      if (pt) onDrag(pt.x, pt.y);
    },
    [getSvgPoint, onDrag]
  );

  const onPointerUp = useCallback(() => {
    draggingRef.current = false;
    setIsDragging(false);
  }, []);

  return {
    isDragging,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
    },
  };
}
