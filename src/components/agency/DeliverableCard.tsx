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
} from "lucide-react";
import type { Deliverable } from "../../types/revise";

interface DeliverableCardProps {
  deliverable: Deliverable;
  agencySlug: string;
  onUploadNewVersion: (deliverable: Deliverable) => void;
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
  // const openPinsCount = latestVersion?.pins.filter((p) => !p.resolved).length;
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

  const handleGenerateLink = async (
    e: React.MouseEvent,
    deliverableId: string,
  ) => {
    e.stopPropagation();
    const res = await fetch(`/api/deliverables/${deliverableId}/client-room`, {
      method: "POST",
      credentials: "include",
    });
    if (!res.ok) return;
    const data = await res.json();
    const fullUrl = `${window.location.origin}${data.url}`;
    await navigator.clipboard.writeText(fullUrl);
    // Trigger your toast notification here ("Client link copied!")
  };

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
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition hover:border-slate-300 hover:shadow-md">
      {/* Preview Image */}
      <Link
        to={reviewPath}
        className="relative block aspect-16/10 w-full overflow-hidden bg-slate-100 border-b border-slate-100"
      >
        <img
          src={latestVersion?.imageUrl}
          alt={deliverable.title}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
        />
        <div className="absolute inset-0 bg-slate-900/0 transition group-hover:bg-slate-900/20 flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={(e) => handleOpenClientRoom(e, deliverable.id)}
            className="opacity-0 group-hover:opacity-100 transition inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3.5 py-1.5 text-xs font-semibold text-slate-900 shadow-md hover:bg-white"
          >
            <span>Open Client Room</span>
            <ExternalLink className="h-3.5 w-3.5 text-indigo-600" />
          </button>

          <button
            type="button"
            onClick={(e) => handleGenerateLink(e, deliverable.id)}
            className="opacity-0 group-hover:opacity-100 transition inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-md hover:bg-indigo-700"
          >
            <span>Copy Link</span>
          </button>
        </div>

        {/* Version Pill */}
        <span className="absolute top-3 left-3 rounded-lg bg-slate-900/85 backdrop-blur-xs px-2.5 py-1 text-xs font-bold text-white shadow-xs">
          v{latestVersion?.versionNumber}
        </span>
      </Link>

      {/* Card Content */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-indigo-600">
                {deliverable.clientName}
              </p>
              <h3 className="mt-0.5 text-base font-semibold text-slate-900 line-clamp-1">
                {deliverable.title}
              </h3>
            </div>
          </div>

          {/* Status & Pin Count Row */}
          <div className="mt-3 flex items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${statusStyles.badge}`}
            >
              {statusStyles.icon}
              <span>{deliverable.status}</span>
            </span>

            {/* <div className="flex items-center gap-1 text-xs font-medium text-slate-500">
              <MessageSquare className="h-3.5 w-3.5 text-slate-400" />
              <span>
                {openPinsCount} {openPinsCount === 1 ? "pin" : "pins"}
              </span>
            </div> */}
          </div>

          {/* <p className="mt-2.5 text-xs text-slate-500 line-clamp-1">
            {deliverable.status === "Approved" && deliverable.approvedAt
              ? `Signed off by ${deliverable.approvedBy} · ${deliverable.approvedAt}`
              : `v${latestVersion?.versionNumber}: ${latestVersion?.releaseNote}`}
          </p> */}
        </div>

        {/* Action Buttons */}
        <div className="mt-4 grid grid-cols-2 gap-2 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                <span className="text-emerald-700">Link Copied!</span>
              </>
            ) : (
              <>
                <Link2 className="h-3.5 w-3.5" />
                <span>Copy Client Link</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onUploadNewVersion(deliverable)}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5 text-indigo-600" />
            <span>New Version</span>
          </button>
        </div>
      </div>
    </div>
  );
}
