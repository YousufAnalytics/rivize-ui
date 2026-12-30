import { Link } from "react-router-dom";
import {
  Layers,
  ArrowLeft,
  Columns2,
  CheckCircle2,
  AlertCircle,
  Lock,
  ShieldAlert,
} from "lucide-react";
import type { Deliverable, DeliverableVersion } from "../../types/revise";
import { formatSlugToTitle } from "../../store/workspaceStorage";

interface ReviewHeaderProps {
  agencySlug: string;
  deliverable: Deliverable;
  selectedVersion: DeliverableVersion;
  onSelectVersion: (versionId: string) => void;
  isCompareMode: boolean;
  onToggleCompare: () => void;
  openPinsCount: number;
  onRequestChanges: () => void;
  onOpenApproveModal: () => void;
}

export default function ReviewHeader({
  agencySlug,
  deliverable,
  selectedVersion,
  onSelectVersion,
  isCompareMode,
  onToggleCompare,
  openPinsCount,
  onRequestChanges,
  onOpenApproveModal,
}: ReviewHeaderProps) {
  const agencyDisplay = formatSlugToTitle(agencySlug);
  const versions = deliverable.versions ?? [];
  const latestVersion = versions[versions.length - 1] ?? selectedVersion;
  const isLatestVersion = selectedVersion.id === latestVersion.id;
  const isApproved = deliverable.status === "Approved";
  const canCompare = versions.length > 1;
  const isFinalRound =
    latestVersion.versionNumber >= deliverable.maxRounds && !isApproved;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3">
        {/* Left: Back to Agency + Deliverable Info */}
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to={`/${agencySlug}`}
            title="Back to Agency Workspace"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 transition hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>

          <div className="flex items-center gap-2.5 min-w-0">
            <div className="hidden sm:flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 text-white">
              <Layers className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600">
                  {agencyDisplay} · Client Proof
                </span>
                <span className="hidden md:inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                  Round {latestVersion.versionNumber} of {deliverable.maxRounds}
                </span>
              </div>
              <h1 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                {deliverable.title}
              </h1>
            </div>
          </div>
        </div>

        {/* Center: Version Switcher & Compare Toggle */}
        <div className="flex items-center gap-2 order-3 sm:order-2 w-full sm:w-auto justify-between sm:justify-center border-t sm:border-t-0 border-slate-100 pt-2 sm:pt-0">
          <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
            {versions.map((v) => {
              const active = v.id === selectedVersion.id;
              const locked = v.id !== latestVersion.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => onSelectVersion(v.id)}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? "bg-white text-slate-900 shadow-2xs border border-slate-200/80"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <span>v{v.versionNumber}</span>
                  {locked && <Lock className="h-3 w-3 text-slate-400" />}
                </button>
              );
            })}
          </div>

          {canCompare && (
            <button
              type="button"
              onClick={onToggleCompare}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                isCompareMode
                  ? "border-indigo-300 bg-indigo-50 text-indigo-700"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              <Columns2 className="h-3.5 w-3.5" />
              <span>{isCompareMode ? "Exit Compare" : "Compare"}</span>
            </button>
          )}
        </div>

        {/* Right: Client Decision Actions */}
        <div className="flex items-center gap-2 order-2 sm:order-3">
          {isApproved ? (
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-700">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>Approved · v{latestVersion.versionNumber}</span>
            </span>
          ) : !isLatestVersion ? (
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-600">
              <Lock className="h-3.5 w-3.5" />
              <span>Viewing Archived v{selectedVersion.versionNumber}</span>
            </span>
          ) : (
            <>
              <button
                type="button"
                onClick={onRequestChanges}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 sm:px-3.5 py-2 text-xs font-semibold text-amber-900 transition hover:bg-amber-100 cursor-pointer"
              >
                <AlertCircle className="h-3.5 w-3.5 text-amber-600" />
                <span>
                  Request Changes
                  {openPinsCount > 0 ? ` (${openPinsCount})` : ""}
                </span>
              </button>

              <button
                type="button"
                onClick={onOpenApproveModal}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 sm:px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-500 cursor-pointer"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Approve</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Scope Guardrail Notice when on Final Included Round */}
      {isFinalRound && (
        <div className="flex items-center justify-center gap-2 border-t border-amber-200/70 bg-amber-50/90 px-4 py-1.5 text-xs text-amber-900">
          <ShieldAlert className="h-3.5 w-3.5 text-amber-600 shrink-0" />
          <span>
            <strong>Final Included Revision Round:</strong> Round{" "}
            {latestVersion.versionNumber} of {deliverable.maxRounds}. Additional
            rounds beyond this will require a scope add-on.
          </span>
        </div>
      )}
    </header>
  );
}
