import React, { useState } from "react";
import { CheckCircle2, X, ShieldCheck } from "lucide-react";
import type { Deliverable } from "../../types/revise";

interface ApprovalModalProps {
  isOpen: boolean;
  onClose: () => void;
  deliverable: Deliverable;
  versionNumber: number;
  openPinsCount: number;
  onConfirmApprove: (approverName: string) => void;
}

export default function ApprovalModal({
  isOpen,
  onClose,
  deliverable,
  versionNumber,
  openPinsCount,
  onConfirmApprove,
}: ApprovalModalProps) {
  const [approverName, setApproverName] = useState(deliverable.clientName);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirmApprove(approverName.trim() || deliverable.clientName);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-emerald-600" />
            <h2 className="text-base font-bold text-slate-900">
              Confirm Final Sign-Off
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/70 p-3.5 text-xs text-emerald-900 space-y-1">
            <p className="font-semibold">
              Approving: {deliverable.title} (v{versionNumber})
            </p>
            <p className="text-emerald-700">
              This will lock v{versionNumber} as final and issue a timestamped
              approval receipt to the agency.
            </p>
          </div>

          {openPinsCount > 0 && (
            <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
              Note: There {openPinsCount === 1 ? "is" : "are"} still{" "}
              <strong>{openPinsCount}</strong> unresolved{" "}
              {openPinsCount === 1 ? "pin" : "pins"} on this version.
            </p>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Approved By (Full Name)
            </label>
            <input
              type="text"
              required
              value={approverName}
              onChange={(e) => setApproverName(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-emerald-500 cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Sign Off & Approve v{versionNumber}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
