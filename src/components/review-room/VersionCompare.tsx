import React, { useState, useRef } from "react";
import { MoveHorizontal } from "lucide-react";
import type { DeliverableVersion } from "../../types/revise";

interface VersionCompareProps {
  beforeVersion: DeliverableVersion;
  afterVersion: DeliverableVersion;
}

export default function VersionCompare({
  beforeVersion,
  afterVersion,
}: VersionCompareProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [sliderPercent, setSliderPercent] = useState<number>(50);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const updateSliderFromClientX = (clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSliderPercent(Math.max(4, Math.min(96, pct)));
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updateSliderFromClientX(e.clientX);
  };

  return (
    <div className="flex h-full w-full flex-col bg-slate-900 select-none overflow-hidden">
      {/* Top Legend Bar */}
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/70 px-4 py-2 text-xs text-slate-300">
        <span>
          Drag the center divider to compare{" "}
          <strong className="text-white">v{beforeVersion.versionNumber}</strong>{" "}
          (Left) vs.{" "}
          <strong className="text-indigo-400">
            v{afterVersion.versionNumber}
          </strong>{" "}
          (Right)
        </span>
      </div>

      {/* Split Canvas */}
      <div className="flex-1 overflow-auto flex items-center justify-center p-4 sm:p-8">
        <div
          ref={containerRef}
          onPointerDown={(e) => {
            setIsDragging(true);
            updateSliderFromClientX(e.clientX);
          }}
          onPointerMove={handlePointerMove}
          onPointerUp={() => setIsDragging(false)}
          onPointerLeave={() => setIsDragging(false)}
          className="relative w-full max-w-[920px] rounded-xl overflow-hidden border border-slate-700 shadow-2xl cursor-ew-resize touch-none"
        >
          {/* Base Layer: After Version (Right Side) */}
          <img
            src={afterVersion.imageUrl}
            alt={`v${afterVersion.versionNumber}`}
            draggable={false}
            className="w-full h-auto block"
          />

          {/* Clipped Overlay Layer: Before Version (Left Side) */}
          <div
            style={{ clipPath: `inset(0 ${100 - sliderPercent}% 0 0)` }}
            className="absolute inset-0"
          >
            <img
              src={beforeVersion.imageUrl}
              alt={`v${beforeVersion.versionNumber}`}
              draggable={false}
              className="w-full h-auto block"
            />
          </div>

          {/* Version Corner Pills */}
          <span className="absolute top-3 left-3 rounded-lg bg-slate-950/85 px-2.5 py-1 text-xs font-bold text-white border border-slate-700">
            Before · v{beforeVersion.versionNumber}
          </span>
          <span className="absolute top-3 right-3 rounded-lg bg-indigo-600/95 px-2.5 py-1 text-xs font-bold text-white shadow-md">
            After · v{afterVersion.versionNumber}
          </span>

          {/* Vertical Divider Line & Drag Handle */}
          <div
            style={{ left: `${sliderPercent}%` }}
            className="absolute inset-y-0 -translate-x-1/2 w-0.5 bg-white shadow-[0_0_12px_rgba(255,255,255,0.9)] pointer-events-none"
          >
            <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-indigo-600 text-white shadow-xl">
              <MoveHorizontal className="h-4 w-4" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
