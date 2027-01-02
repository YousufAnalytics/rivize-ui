import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Link2,
  Check,
  Plus,
  ExternalLink,
  CheckCircle2,
  Clock,
  AlertCircle,
  MessageSquare,
  History,
} from "lucide-react";
import type { Deliverable } from "../../types/revise";

interface DeliverableCardProps {
  deliverable: Deliverable;
  agencySlug: string;
  onUploadNewVersion: (deliverable: Deliverable) => void;
}

function formatRelativeTime(dateInput?: string | number | Date) {
  if (!dateInput) return "Recently";
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return String(dateInput);

  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSeconds < 60) return "Just now";
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}

export default function DeliverableCard({
  deliverable,
  agencySlug,
  onUploadNewVersion,
}: DeliverableCardProps) {
  console.log(deliverable);
  const [copied, setCopied] = useState(false);

  const latestVersion =
    deliverable.versions &&
    deliverable.versions[deliverable.versions.length - 1];

  const totalPinsCount = latestVersion?.pins?.length ?? 0;
  const openPinsCount =
    latestVersion?.pins?.filter((p) => !p.resolved).length ?? 0;
  const lastUpdated = formatRelativeTime(
    (latestVersion as { createdAt?: string; updatedAt?: string } | undefined)
      ?.updatedAt ||
      (latestVersion as { createdAt?: string } | undefined)?.createdAt ||
      (deliverable as { updatedAt?: string; createdAt?: string }).updatedAt ||
      (deliverable as { createdAt?: string }).createdAt,
  );

  const reviewPath = `/${agencySlug}/review/${deliverable.id}`;

  const handleCopyLink = () => {
    const fullUrl = `${window.location.origin}${reviewPath}`;
    navigator.clipboard.writeText(fullUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const statusStyles = {
    "In Review": {
      badge: "bg-sky-50 text-sky-700 border-sky-200",
      icon: <Clock className="h-3.5 w-3.5 text-sky-600" />,
    },
    "Changes Requested": {
      badge: "bg-amber-50 text-amber-800 border-amber-200",
      icon: <AlertCircle className="h-3.5 w-3.5 text-amber-600" />,
    },
    Approved: {
      badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
      icon: <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />,
    },
  }[deliverable.status];

  // const handleGenerateLink = async (
  //   e: React.MouseEvent,
  //   deliverableId: string,
  // ) => {
  //   e.stopPropagation();
  //   const res = await fetch(`/api/deliverables/${deliverableId}/client-room`, {
  //     method: "POST",
  //     credentials: "include",
  //   });
  //   if (!res.ok) return;
  //   const data = await res.json();
  //   const fullUrl = `${window.location.origin}${data.url}`;
  //   await navigator.clipboard.writeText(fullUrl);
  //   // Trigger your toast notification here ("Client link copied!")
  // };

  const handleOpenClientRoom = async (
    e: React.MouseEvent<HTMLButtonElement>,
    deliverableId: string,
  ) => {
    e.preventDefault();
    e.stopPropagation();

    // Do NOT pass "noopener,noreferrer" here or newTab will be null
    const newTab = window.open("", "_blank");
    if (!newTab) return;

    try {
      const res = await fetch(
        `/api/deliverables/${deliverableId}/client-room`,
        {
          method: "POST",
          credentials: "include",
        },
      );

      if (!res.ok) {
        console.error("Client room API failed:", res.status);
        newTab.close();
        return;
      }

      const data = await res.json();
      if (!data.url) {
        console.error("Missing url in response:", data);
        newTab.close();
        return;
      }

      newTab.opener = null;
      newTab.location.href = `${window.location.origin}${data.url}`;
    } catch (err) {
      console.error("Failed to open client room:", err);
      newTab.close();
    }
  };

  return (
    <div className="group flex flex-col sm:flex-row overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition-all duration-200 hover:border-slate-300 hover:shadow-md">
      {/* Left: Preview Image — stretches to full card height */}
      <Link
        to={reviewPath}
        className="relative block w-full sm:w-36 md:w-40 shrink-0 overflow-hidden bg-slate-100 border-b sm:border-b-0 sm:border-r border-slate-100 h-48 sm:h-auto sm:self-stretch"
      >
        <img
          src={latestVersion?.imageUrl}
          alt={deliverable.title}
          className="h-full w-full object-cover object-center transition duration-300 group-hover:scale-[1.03]"
        />

        {/* Version Pill */}
        <span className="absolute top-2.5 left-2.5 z-20 rounded-full bg-slate-900/75 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-white ring-1 ring-white/20 backdrop-blur-xs">
          v{latestVersion?.versionNumber}
        </span>

        {/* Hover Overlay */}
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-900/0 opacity-0 transition-all duration-200 group-hover:bg-slate-900/35 group-hover:opacity-100">
          <button
            type="button"
            onClick={(e) => handleOpenClientRoom(e, deliverable.id)}
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 shadow-md transition hover:bg-slate-50 cursor-pointer"
          >
            <span>Open Room</span>
            <ExternalLink className="h-3 w-3 text-indigo-600" />
          </button>
        </div>
      </Link>

      {/* Right: Details & Actions */}
      <div className="flex flex-1 flex-col justify-between p-4 min-w-0">
        <div>
          {/* Client + Status Row */}
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-xs font-medium text-indigo-600">
              {deliverable.clientName}
            </p>
            <span
              className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${statusStyles.badge}`}
            >
              {statusStyles.icon}
              <span>{deliverable.status}</span>
            </span>
          </div>

          {/* Deliverable Title */}
          <Link to={reviewPath} className="mt-1.5 block">
            <h3 className="truncate text-base font-semibold capitalize text-slate-900 transition group-hover:text-indigo-600">
              {deliverable.title}
            </h3>
          </Link>

          {/* Release Note */}
          {latestVersion?.releaseNote && (
            <p className="mt-1 line-clamp-2 text-xs text-slate-500">
              v{latestVersion.versionNumber}: {latestVersion.releaseNote}
            </p>
          )}
        </div>

        {/* Metadata + Actions */}
        <div className="mt-4 space-y-3">
          {/* Comments / Pins & Last Updated */}
          <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <MessageSquare className="h-3.5 w-3.5 text-slate-400" />
              <span>
                {totalPinsCount === 0
                  ? "No comments"
                  : openPinsCount > 0
                    ? `${openPinsCount} open ${openPinsCount === 1 ? "pin" : "pins"}`
                    : `${totalPinsCount} resolved`}
              </span>
            </span>
            <span className="inline-flex items-center gap-1 shrink-0">
              <History className="h-3.5 w-3.5 text-slate-400" />
              <span>{lastUpdated}</span>
            </span>
          </div>

          {/* Action Buttons — flex-1 prevents clipping on narrow cards */}
          <div className="flex items-center gap-2 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={handleCopyLink}
              title="Copy review link"
              className="inline-flex flex-1 min-w-0 items-center justify-center gap-1.5 rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 ring-1 ring-inset ring-slate-200 transition hover:bg-indigo-50 hover:text-indigo-700 hover:ring-indigo-200 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span className="truncate text-emerald-700">Copied</span>
                </>
              ) : (
                <>
                  <Link2 className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">Copy Link</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onUploadNewVersion(deliverable)}
              className="inline-flex flex-1 min-w-0 items-center justify-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 ring-1 ring-inset ring-slate-200 transition hover:bg-slate-50 hover:ring-slate-300 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5 shrink-0 text-indigo-600" />
              <span className="truncate">New Version</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
