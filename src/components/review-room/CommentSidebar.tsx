import { useState, type FormEvent } from "react";
import {
  CheckCircle2,
  Circle,
  MessageSquare,
  Send,
  FileText,
} from "lucide-react";
import type { DeliverableVersion } from "../../types/revise";

interface CommentSidebarProps {
  version: DeliverableVersion;
  selectedPinId: string | null;
  onSelectPin: (pinId: string | null) => void;
  onToggleResolve: (pinId: string) => void;
  onAddReply: (pinId: string, text: string) => void;
}

type CommentFilter = "all" | "open" | "resolved";

export default function CommentSidebar({
  version,
  selectedPinId,
  onSelectPin,
  onToggleResolve,
  onAddReply,
}: CommentSidebarProps) {
  const [filter, setFilter] = useState<CommentFilter>("all");
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const pins = version.pins ?? [];
  const openCount = pins.filter((p) => !p.resolved).length;
  const resolvedCount = pins.filter((p) => p.resolved).length;

  const filteredPins = pins.filter((pin) => {
    if (filter === "open") return !pin.resolved;
    if (filter === "resolved") return pin.resolved;
    return true;
  });

  const handleReplySubmit = (e: FormEvent<HTMLFormElement>, pinId: string) => {
    e.preventDefault();
    const text = (replyDrafts[pinId] || "").trim();
    if (!text) return;
    onAddReply(pinId, text);
    setReplyDrafts((prev) => ({ ...prev, [pinId]: "" }));
  };

  return (
    <aside className="flex h-full w-full flex-col border-t lg:border-t-0 lg:border-l border-slate-200 bg-white">
      {/* Version Release Notes Banner */}
      <div className="border-b border-slate-100 bg-slate-50/80 px-4 py-3">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          <FileText className="h-3.5 w-3.5 text-indigo-500" />
          <span>v{version.versionNumber} Release Notes</span>
        </div>
        <p className="mt-1 text-xs text-slate-700 leading-relaxed">
          {version.releaseNote}
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          {(
            [
              { id: "all", label: `All (${pins.length})` },
              { id: "open", label: `Open (${openCount})` },
              { id: "resolved", label: `Resolved (${resolvedCount})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                filter === tab.id
                  ? "bg-slate-900 text-white"
                  : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Pins & Threads List */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
        {filteredPins.map((pin) => {
          const isSelected = selectedPinId === pin.id;
          const replies = pin.replies ?? [];

          return (
            <div
              key={pin.id}
              onClick={() => onSelectPin(pin.id)}
              className={`p-4 transition cursor-pointer ${
                isSelected ? "bg-indigo-50/50" : "hover:bg-slate-50/70"
              }`}
            >
              {/* Pin Header */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      pin.resolved
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-amber-100 text-amber-900"
                    }`}
                  >
                    {pin.pinNumber}
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-slate-900">
                      {pin.author}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {pin.createdAt}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleResolve(pin.id);
                  }}
                  title={pin.resolved ? "Reopen pin" : "Mark as resolved"}
                  className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold transition cursor-pointer ${
                    pin.resolved
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                  }`}
                >
                  {pin.resolved ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                      <span>Resolved</span>
                    </>
                  ) : (
                    <>
                      <Circle className="h-3.5 w-3.5" />
                      <span>Resolve</span>
                    </>
                  )}
                </button>
              </div>

              {/* Pin Comment Body */}
              <p
                className={`mt-2 text-xs leading-relaxed ${
                  pin.resolved
                    ? "text-slate-400 line-through"
                    : "text-slate-800"
                }`}
              >
                {pin.text}
              </p>

              {/* Replies */}
              {replies.length > 0 && (
                <div className="mt-3 space-y-2 border-l-2 border-indigo-200 pl-3">
                  {replies.map((rep) => (
                    <div key={rep.id} className="text-xs">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-slate-800">
                          {rep.author}
                        </span>
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                          {rep.role}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {rep.createdAt}
                        </span>
                      </div>
                      <p className="mt-0.5 text-slate-600">{rep.text}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Quick Reply Form */}
              <form
                onSubmit={(e) => handleReplySubmit(e, pin.id)}
                onClick={(e) => e.stopPropagation()}
                className="mt-3 flex items-center gap-1.5"
              >
                <input
                  type="text"
                  value={replyDrafts[pin.id] || ""}
                  onChange={(e) =>
                    setReplyDrafts((prev) => ({
                      ...prev,
                      [pin.id]: e.target.value,
                    }))
                  }
                  placeholder="Write a reply..."
                  className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 hover:bg-indigo-600 hover:text-white transition cursor-pointer"
                >
                  <Send className="h-3 w-3" />
                </button>
              </form>
            </div>
          );
        })}

        {filteredPins.length === 0 && (
          <div className="flex flex-col items-center justify-center p-10 text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <MessageSquare className="h-5 w-5" />
            </div>
            <p className="mt-3 text-xs font-semibold text-slate-700">
              No comments in this view
            </p>
            <p className="mt-1 text-[11px] text-slate-400">
              Click anywhere on the artwork to drop a numbered pin.
            </p>
          </div>
        )}
      </div>
    </aside>
  );
}
