import React, { useState, useRef } from "react";
import {
  ZoomIn,
  ZoomOut,
  Eye,
  EyeOff,
  MousePointerClick,
  Send,
  X,
} from "lucide-react";
import type { DeliverableVersion } from "../../types/revise";

interface PinCanvasProps {
  version: DeliverableVersion;
  isLocked: boolean;
  selectedPinId: string | null;
  onSelectPin: (pinId: string | null) => void;
  onAddPin: (coords: { x: number; y: number; text: string }) => void;
}

export default function PinCanvas({
  version,
  isLocked,
  selectedPinId,
  onSelectPin,
  onAddPin,
}: PinCanvasProps) {
  const imageContainerRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState<number>(100);
  const [showPins, setShowPins] = useState<boolean>(true);
  const [draftCoords, setDraftCoords] = useState<{
    x: number;
    y: number;
  } | null>(null);
  const [draftText, setDraftText] = useState("");

  const handleStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isLocked) return;
    const rect = imageContainerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = Math.max(
      2,
      Math.min(
        98,
        Number((((e.clientX - rect.left) / rect.width) * 100).toFixed(1)),
      ),
    );
    const y = Math.max(
      2,
      Math.min(
        98,
        Number((((e.clientY - rect.top) / rect.height) * 100).toFixed(1)),
      ),
    );

    setDraftCoords({ x, y });
    setDraftText("");
    onSelectPin(null);
  };

  const handleSaveDraftPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftCoords || !draftText.trim()) return;
    onAddPin({
      x: draftCoords.x,
      y: draftCoords.y,
      text: draftText.trim(),
    });
    setDraftCoords(null);
    setDraftText("");
  };

  return (
    <div className="relative flex h-full w-full flex-col bg-slate-900 select-none overflow-hidden">
      {/* Top Canvas Helper Hint */}
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/70 px-4 py-2 text-xs text-slate-300">
        <div className="flex items-center gap-2">
          <MousePointerClick className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
          <span>
            {isLocked
              ? `Read-only snapshot of v${version.versionNumber}. Switch to latest version to drop new pins.`
              : "Click anywhere on the artwork to drop a feedback pin."}
          </span>
        </div>
        <span className="hidden sm:inline text-slate-400">
          {version.pins.length} {version.pins.length === 1 ? "pin" : "pins"} on
          v{version.versionNumber}
        </span>
      </div>

      {/* Scrollable Stage */}
      <div className="flex-1 overflow-auto flex items-center justify-center p-4 sm:p-8">
        <div
          ref={imageContainerRef}
          onClick={handleStageClick}
          style={{
            width: `${zoom}%`,
            maxWidth: zoom === 100 ? "920px" : "none",
          }}
          className={`relative max-w-full max-h-full rounded-xl overflow-visible shadow-2xl ${
            isLocked ? "cursor-default" : "cursor-crosshair"
          }`}
        >
          <img
            src={version.imageUrl}
            alt={`Version ${version.versionNumber}`}
            draggable={false}
            className="max-w-full max-h-full w-auto h-auto object-contain rounded-xl border border-slate-700/80 block"
          />

          {/* Existing Numbered Pins */}
          {showPins &&
            version.pins.map((pin) => {
              const isSelected = selectedPinId === pin.id;
              return (
                <button
                  key={pin.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setDraftCoords(null);
                    onSelectPin(isSelected ? null : pin.id);
                  }}
                  style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                  title={`Pin #${pin.pinNumber}: ${pin.text}`}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full text-xs font-extrabold shadow-lg transition-transform cursor-pointer ${
                    pin.resolved
                      ? "bg-emerald-500 text-white ring-2 ring-white/90"
                      : isSelected
                        ? "bg-indigo-600 text-white scale-125 ring-4 ring-indigo-400/50 z-20"
                        : "bg-amber-500 text-slate-950 ring-2 ring-white hover:scale-110 z-10"
                  }`}
                >
                  {pin.pinNumber}
                </button>
              );
            })}

          {/* New Draft Pin Popover */}
          {draftCoords && !isLocked && (
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                left: `${Math.min(72, Math.max(12, draftCoords.x))}%`,
                top: `${Math.min(75, draftCoords.y)}%`,
              }}
              className="absolute z-30 mt-3 -translate-x-1/2 w-64 sm:w-72 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-[11px] text-white">
                    {version.pins.length + 1}
                  </span>
                  New Feedback Pin
                </span>
                <button
                  type="button"
                  onClick={() => setDraftCoords(null)}
                  className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <form onSubmit={handleSaveDraftPin} className="space-y-2.5">
                <textarea
                  autoFocus
                  rows={2}
                  value={draftText}
                  onChange={(e) => setDraftText(e.target.value)}
                  placeholder="Describe the change needed here..."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
                />
                <div className="flex justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => setDraftCoords(null)}
                    className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!draftText.trim()}
                    className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-40 cursor-pointer"
                  >
                    <Send className="h-3 w-3" />
                    <span>Add Pin</span>
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* Floating Bottom Zoom & Pin Visibility Pill */}
      <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 z-20">
        <div className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-950/90 backdrop-blur-xs px-3 py-1.5 text-xs text-slate-200 shadow-xl">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(60, z - 20))}
            title="Zoom out"
            className="rounded-full p-1 hover:bg-slate-800 cursor-pointer"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <span className="w-10 text-center font-mono text-[11px] font-semibold">
            {zoom}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(160, z + 20))}
            title="Zoom in"
            className="rounded-full p-1 hover:bg-slate-800 cursor-pointer"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>

          <div className="mx-1 h-3.5 w-px bg-slate-700" />

          <button
            type="button"
            onClick={() => setShowPins((v) => !v)}
            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium hover:bg-slate-800 cursor-pointer"
          >
            {showPins ? (
              <>
                <Eye className="h-3.5 w-3.5 text-indigo-400" />
                <span>Hide Pins</span>
              </>
            ) : (
              <>
                <EyeOff className="h-3.5 w-3.5 text-slate-400" />
                <span>Show Pins</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
