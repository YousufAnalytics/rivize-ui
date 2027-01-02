import { useEffect, useState, type FormEvent, type MouseEvent } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Columns2,
  Eye,
  MapPin,
  Send,
  User,
  X,
} from "lucide-react";

type Viewer = {
  viewerKey: string;
  displayName: string;
  role: "owner" | "client" | "guest";
};

type Comment = {
  id: string;
  authorKey: string;
  authorName: string;
  authorRole: "owner" | "client" | "guest";
  body: string;
  pinX?: number | null;
  pinY?: number | null;
  createdAt: string;
};

type RoomVersion = {
  id: string;
  versionNumber: number;
  imageUrl: string;
  releaseNote?: string;
  uploadedAt?: string;
};

type RoomData = {
  deliverableId: string;
  title?: string;
  status?: string;
  imageUrl?: string;
  versions?: RoomVersion[];
};

function getGuestId(): string {
  let id = sessionStorage.getItem("cr_guest_id");
  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem("cr_guest_id", id);
  }
  return id;
}

export default function ClientReviewRoom() {
  const { token = "" } = useParams<{ token: string }>();

  const [room, setRoom] = useState<RoomData | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [viewers, setViewers] = useState<Viewer[]>([]);
  const [currentViewerKey, setCurrentViewerKey] = useState("");
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentText, setCommentText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Version & compare state
  const [selectedVersionId, setSelectedVersionId] = useState<string>("");
  const [compareMode, setCompareMode] = useState(false);
  const [compareVersionId, setCompareVersionId] = useState<string>("");

  // Pinning state
  const [draftPin, setDraftPin] = useState<{ x: number; y: number } | null>(
    null,
  );
  const [activePinId, setActivePinId] = useState<string | null>(null);

  // Mobile comments drawer collapse state
  const [commentsOpen, setCommentsOpen] = useState(true);

  useEffect(() => {
    if (!token) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    const guestId = getGuestId();
    let cancelled = false;

    const loadRoom = async () => {
      try {
        const res = await fetch(`/api/client-rooms/${token}`, {
          credentials: "include",
        });
        if (!res.ok) {
          if (!cancelled) setNotFound(true);
          return;
        }
        const data = (await res.json()) as RoomData;
        if (!cancelled) {
          setRoom(data);
          const list = data.versions || [];
          if (list.length > 0) {
            const latest = list[list.length - 1];
            setSelectedVersionId(latest.id);
            if (list.length > 1) {
              setCompareVersionId(list[list.length - 2].id);
            }
          }
        }
      } catch {
        if (!cancelled) setNotFound(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    const pingPresence = async () => {
      try {
        const res = await fetch(`/api/client-rooms/${token}/presence`, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ guestId, guestName: "Guest Client" }),
        });
        if (!res.ok) return;
        const data = (await res.json()) as {
          viewers: Viewer[];
          currentViewerKey: string;
        };
        if (!cancelled) {
          setViewers(data.viewers || []);
          setCurrentViewerKey(data.currentViewerKey || "");
        }
      } catch {
        // ignore transient polling errors
      }
    };

    const loadComments = async () => {
      try {
        const res = await fetch(`/api/client-rooms/${token}/comments`, {
          credentials: "include",
        });
        if (!res.ok) return;
        const data = (await res.json()) as { comments: Comment[] };
        if (!cancelled) setComments(data.comments || []);
      } catch {
        // ignore transient polling errors
      }
    };

    void loadRoom();
    void pingPresence();
    void loadComments();

    const interval = window.setInterval(() => {
      void pingPresence();
      void loadComments();
    }, 10000);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [token]);

  const versions =
    room?.versions && room.versions.length > 0
      ? room.versions
      : room?.imageUrl
        ? [{ id: "default", versionNumber: 1, imageUrl: room.imageUrl }]
        : [];

  const latestVersion = versions[versions.length - 1];
  const activeVersion =
    versions.find((v) => v.id === selectedVersionId) || latestVersion;
  const compareVersion =
    versions.find((v) => v.id === compareVersionId) ||
    versions.find((v) => v.id !== activeVersion?.id) ||
    null;

  const canCompare = versions.length > 1;

  const handleImageClick = (e: MouseEvent<HTMLImageElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    setDraftPin({
      x: Math.max(0, Math.min(100, Number(x.toFixed(2)))),
      y: Math.max(0, Math.min(100, Number(y.toFixed(2)))),
    });
    setActivePinId(null);
    setCommentsOpen(true);
  };

  const handleSubmitComment = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed || !token || submitting) return;

    setSubmitting(true);
    try {
      const res = await fetch(`/api/client-rooms/${token}/comments`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          body: trimmed,
          guestId: getGuestId(),
          guestName: "Guest Client",
          pinX: draftPin ? draftPin.x : null,
          pinY: draftPin ? draftPin.y : null,
        }),
      });
      if (!res.ok) return;
      const data = (await res.json()) as { comment: Comment };
      setComments((prev) => [...prev, data.comment]);
      setCommentText("");
      setDraftPin(null);
      if (data.comment.pinX != null && data.comment.pinY != null) {
        setActivePinId(data.comment.id);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const pinnedComments = comments.filter(
    (c) => c.pinX != null && c.pinY != null,
  );
  const getPinNumber = (commentId: string) => {
    const idx = pinnedComments.findIndex((p) => p.id === commentId);
    return idx >= 0 ? idx + 1 : null;
  };

  if (loading) {
    return (
      <div className="min-h-dvh bg-slate-50 flex items-center justify-center text-sm text-slate-500">
        Loading client room...
      </div>
    );
  }

  if (notFound || !room) {
    return (
      <div className="min-h-dvh bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-xl font-bold text-slate-900">
          Review Link Not Found
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          This client room link may be invalid or removed.
        </p>
        <Link
          to="/"
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Home</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex h-dvh w-full flex-col bg-slate-100 overflow-hidden">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="min-w-0">
            <h1 className="truncate text-base font-semibold text-slate-900">
              {room.title || "Client Room"}
            </h1>
            <p className="text-xs text-slate-500">
              {compareMode
                ? "Comparing versions side by side"
                : "Click anywhere on the image to drop a pin"}
            </p>
          </div>
          {room.status && (
            <span className="shrink-0 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 border border-indigo-200">
              {room.status}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
            <Eye className="h-3.5 w-3.5 text-emerald-600" />
            Viewing:
          </span>
          {viewers.length === 0 ? (
            <span className="text-xs text-slate-400">Just you</span>
          ) : (
            viewers.map((v) => (
              <span
                key={v.viewerKey}
                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                {v.viewerKey === currentViewerKey
                  ? `${v.displayName} (You)`
                  : v.displayName}
              </span>
            ))
          )}
        </div>
      </header>

      {/* Version Switcher & Compare Bar */}
      {versions.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-5 py-2">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            <span className="mr-1 text-xs font-medium text-slate-500">
              Version:
            </span>
            {versions.map((v) => {
              const isSelected = activeVersion?.id === v.id;
              const isLatest = latestVersion?.id === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => {
                    setSelectedVersionId(v.id);
                    if (compareMode && v.id === compareVersionId) {
                      const other = versions.find((item) => item.id !== v.id);
                      if (other) setCompareVersionId(other.id);
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                    isSelected
                      ? "bg-slate-900 text-white shadow-sm"
                      : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  <span>v{v.versionNumber}</span>
                  {isLatest && (
                    <span
                      className={`rounded px-1 py-0.5 text-[9px] uppercase leading-none ${
                        isSelected
                          ? "bg-emerald-500/20 text-emerald-200"
                          : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      Latest
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {canCompare && (
            <div className="flex items-center gap-2">
              {compareMode && compareVersion && (
                <select
                  value={compareVersion.id}
                  onChange={(e) => setCompareVersionId(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
                >
                  {versions
                    .filter((v) => v.id !== activeVersion?.id)
                    .map((v) => (
                      <option key={v.id} value={v.id}>
                        Compare with v{v.versionNumber}
                      </option>
                    ))}
                </select>
              )}
              <button
                type="button"
                onClick={() => setCompareMode((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold transition-colors border ${
                  compareMode
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                <Columns2 className="h-3.5 w-3.5" />
                <span>{compareMode ? "Exit Compare" : "Compare"}</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Main Split View: Preview + Comments */}
      <div className="flex flex-1 flex-col lg:flex-row min-h-0 overflow-hidden">
        {/* Preview Area */}
        <main className="flex-1 overflow-y-auto p-3 lg:p-6">
          <div className="flex min-h-full w-full flex-col items-center justify-start lg:justify-center gap-3">
            {!activeVersion ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white px-8 py-12 text-center text-sm text-slate-500">
                No preview image found for this deliverable.
              </div>
            ) : compareMode && compareVersion ? (
              /* Side-by-Side Compare View */
              <div className="grid w-full max-w-5xl grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-600 px-1">
                    <span>v{compareVersion.versionNumber} (Previous)</span>
                    {compareVersion.uploadedAt && (
                      <span className="font-normal text-slate-400">
                        {compareVersion.uploadedAt}
                      </span>
                    )}
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm">
                    <img
                      src={compareVersion.imageUrl}
                      alt={`Version ${compareVersion.versionNumber}`}
                      className="w-full max-h-[68dvh] rounded-lg object-contain"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold text-indigo-700 px-1">
                    <span>
                      v{activeVersion.versionNumber}
                      {activeVersion.id === latestVersion?.id
                        ? " (Latest)"
                        : ""}
                    </span>
                    {activeVersion.uploadedAt && (
                      <span className="font-normal text-slate-400">
                        {activeVersion.uploadedAt}
                      </span>
                    )}
                  </div>
                  <div className="rounded-xl border-2 border-indigo-400 bg-white p-1.5 shadow-sm">
                    <img
                      src={activeVersion.imageUrl}
                      alt={`Version ${activeVersion.versionNumber}`}
                      className="w-full max-h-[68dvh] rounded-lg object-contain"
                    />
                  </div>
                </div>
              </div>
            ) : (
              /* Single Pinnable View */
              <>
                <div className="relative inline-block shrink-0 select-none rounded-xl border border-slate-200 bg-white shadow-sm">
                  <img
                    src={activeVersion.imageUrl}
                    alt={room.title || `Version ${activeVersion.versionNumber}`}
                    draggable={false}
                    onClick={handleImageClick}
                    className={`block max-w-full h-auto w-auto cursor-crosshair rounded-xl lg:max-h-[72dvh] ${
                      commentsOpen ? "max-h-[38dvh]" : "max-h-[70dvh]"
                    }`}
                  />

                  {/* Transparent Hollow-Ring Pins */}
                  {pinnedComments.map((c, index) => {
                    const isSelected = activePinId === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActivePinId(c.id);
                          setDraftPin(null);
                          setCommentsOpen(true);
                        }}
                        style={{ left: `${c.pinX}%`, top: `${c.pinY}%` }}
                        title={`${c.authorName}: ${c.body}`}
                        className={`group absolute -translate-x-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full border-2 bg-transparent shadow-sm transition-transform ${
                          isSelected
                            ? "scale-125 border-indigo-500 z-20 ring-4 ring-indigo-300/60"
                            : "border-white/90 ring-1 ring-slate-900/50 hover:scale-110 hover:border-indigo-400 z-10"
                        }`}
                      >
                        <span
                          className={`absolute -top-2 -right-2 flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-bold text-white shadow ${
                            isSelected
                              ? "bg-indigo-600"
                              : "bg-slate-900/85 group-hover:bg-indigo-600"
                          }`}
                        >
                          {index + 1}
                        </span>
                      </button>
                    );
                  })}

                  {/* Draft Pin */}
                  {draftPin && (
                    <div
                      style={{ left: `${draftPin.x}%`, top: `${draftPin.y}%` }}
                      className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 z-30 h-7 w-7 rounded-full border-2 border-indigo-500 bg-transparent shadow-sm ring-4 ring-indigo-300/60 animate-pulse"
                    />
                  )}
                </div>

                {(activeVersion.releaseNote || activeVersion.uploadedAt) && (
                  <div className="flex flex-wrap items-center justify-center gap-2 rounded-full bg-white/90 border border-slate-200 px-3.5 py-1 text-xs text-slate-600 shadow-sm">
                    <span className="font-semibold text-slate-800">
                      v{activeVersion.versionNumber}
                    </span>
                    {activeVersion.releaseNote && (
                      <span>— {activeVersion.releaseNote}</span>
                    )}
                    {activeVersion.uploadedAt && (
                      <span className="text-slate-400">
                        ({activeVersion.uploadedAt})
                      </span>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </main>

        {/* User-Specific Comments Sidebar (collapsible on mobile) */}
        <aside
          className={`flex w-full lg:w-[380px] lg:h-full shrink-0 flex-col border-t lg:border-t-0 lg:border-l border-slate-200 bg-white transition-all duration-200 ${
            commentsOpen ? "h-[36dvh]" : "h-auto"
          }`}
        >
          {/* Header — clickable on mobile to collapse/expand */}
          <button
            type="button"
            onClick={() => setCommentsOpen((prev) => !prev)}
            className="flex w-full items-center justify-between border-b border-slate-200 px-4 py-3 text-left text-sm font-semibold text-slate-900 lg:pointer-events-none"
          >
            <span>Comments ({comments.length})</span>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 lg:hidden">
              {commentsOpen ? (
                <>
                  <span>Hide</span>
                  <ChevronDown className="h-4 w-4" />
                </>
              ) : (
                <>
                  <span>Show</span>
                  <ChevronUp className="h-4 w-4" />
                </>
              )}
            </span>
          </button>

          {/* Body & Input — hidden on mobile when collapsed, always visible on desktop */}
          <div
            className={`flex-1 flex-col min-h-0 ${
              commentsOpen ? "flex" : "hidden lg:flex"
            }`}
          >
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {comments.length === 0 ? (
                <p className="text-center text-xs text-slate-400 py-8">
                  Click on the image to place a pin, or write a comment below.
                </p>
              ) : (
                comments.map((c) => {
                  const isMe = c.authorKey === currentViewerKey;
                  const pinNum = getPinNumber(c.id);
                  const isSelected = activePinId === c.id;

                  return (
                    <div
                      key={c.id}
                      onClick={() => {
                        if (pinNum !== null) {
                          setActivePinId(c.id);
                          setCompareMode(false);
                        }
                      }}
                      className={`rounded-xl border p-3 transition-colors ${
                        pinNum !== null ? "cursor-pointer" : ""
                      } ${
                        isSelected
                          ? "border-indigo-500 bg-indigo-50 ring-2 ring-indigo-200"
                          : isMe
                            ? "ml-4 border-indigo-200 bg-indigo-50/50"
                            : "mr-4 border-slate-200 bg-slate-50"
                      }`}
                    >
                      <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
                          {pinNum !== null ? (
                            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white">
                              {pinNum}
                            </span>
                          ) : (
                            <User className="h-3 w-3 text-slate-500" />
                          )}
                          {isMe ? `${c.authorName} (You)` : c.authorName}
                        </span>
                        <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-medium uppercase text-slate-600">
                          {c.authorRole}
                        </span>
                      </div>
                      <p className="text-sm text-slate-800 whitespace-pre-wrap">
                        {c.body}
                      </p>
                    </div>
                  );
                })
              )}
            </div>

            <div className="border-t border-slate-200 p-3 space-y-2">
              {draftPin && (
                <div className="flex items-center justify-between rounded-lg bg-indigo-50 border border-indigo-200 px-2.5 py-1.5 text-xs text-indigo-800">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <MapPin className="h-3.5 w-3.5 text-indigo-600" />
                    Pin placed ({draftPin.x}%, {draftPin.y}%)
                  </span>
                  <button
                    type="button"
                    onClick={() => setDraftPin(null)}
                    className="rounded p-0.5 hover:bg-indigo-100 text-indigo-600"
                    title="Remove pin"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              <form onSubmit={handleSubmitComment} className="flex gap-2">
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder={
                    draftPin
                      ? "Describe the change at this pin..."
                      : "Write a comment..."
                  }
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={submitting || !commentText.trim()}
                  className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Send</span>
                </button>
              </form>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
