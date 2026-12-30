import React, { useState, useRef } from "react";
import { X, UploadCloud, FileImage, Sparkles } from "lucide-react";
import type { ClientAccount, Deliverable } from "../../types/revise";
import { uploadImageToB2 } from "../../services/upload";

interface UploadVersionModalProps {
  isOpen: boolean;
  onClose: () => void;
  clients: ClientAccount[];
  existingDeliverable?: Deliverable | null;
  onCreateDeliverable: (params: {
    title: string;
    clientName: string | null;
    imageUrl: string;
    releaseNote: string;
    maxRounds: number;
  }) => void;
  onUploadNewVersion: (
    deliverableId: string,
    imageUrl: string,
    releaseNote: string,
  ) => void;
}

export default function UploadVersionModal({
  isOpen,
  onClose,
  clients,
  existingDeliverable,
  onCreateDeliverable,
  onUploadNewVersion,
}: UploadVersionModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isNewVersionMode = Boolean(existingDeliverable);
  const nextVersionNumber = existingDeliverable
    ? existingDeliverable &&
      existingDeliverable.versions &&
      existingDeliverable.versions.length + 1
    : 1;

  const [title, setTitle] = useState(existingDeliverable?.title || "");
  const [clientName, setClientName] = useState<string>(
    existingDeliverable?.clientName || clients[0]?.name || "",
  );
  const [maxRounds, setMaxRounds] = useState(
    existingDeliverable?.maxRounds || 3,
  );
  const [releaseNote, setReleaseNote] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [fileName, setFileName] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  if (!isOpen) return null;

  // 1. Shared helper that accepts a File directly
  const processFile = (file?: File) => {
    if (!file) return;
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file)); // Instant local preview (no base64!)
  };

  // 2. For <input type="file" onChange={handleFileChange} />
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    processFile(e.target.files?.[0]);
  };
  // Generates a polished sample revision graphic if user clicks "Use Sample Artwork" during a quick demo
  const useSampleGraphic = () => {
    const sampleSvg = `data:image/svg+xml;utf8,${encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="750" viewBox="0 0 1200 750">
        <defs>
          <linearGradient id="rev" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#1e1b4b"/>
            <stop offset="100%" stop-color="#4f46e5"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="750" fill="url(#rev)"/>
        <rect x="90" y="120" width="230" height="40" rx="20" fill="#facc15"/>
        <text x="205" y="146" font-family="system-ui, sans-serif" font-size="16" font-weight="800" fill="#0f172a" text-anchor="middle">UPDATED · VERSION ${nextVersionNumber}</text>
        <text x="90" y="275" font-family="system-ui, sans-serif" font-size="66" font-weight="800" fill="#ffffff">${
          existingDeliverable?.title || title || "Revised Campaign Creative"
        }</text>
        <text x="90" y="345" font-family="system-ui, sans-serif" font-size="26" fill="#cbd5e1">Client feedback applied · Tightened spacing &amp; updated lookbook</text>
        <rect x="90" y="420" width="260" height="64" rx="14" fill="#facc15"/>
        <text x="220" y="460" font-family="system-ui, sans-serif" font-size="22" font-weight="700" fill="#0f172a" text-anchor="middle">Shop Now →</text>
        <rect x="740" y="170" width="370" height="410" rx="28" fill="#ffffff" fill-opacity="0.14" stroke="#facc15" stroke-width="3"/>
        <text x="925" y="365" font-family="system-ui, sans-serif" font-size="24" font-weight="700" fill="#ffffff" text-anchor="middle">NEW LOOKBOOK VISUAL</text>
        <text x="925" y="402" font-family="system-ui, sans-serif" font-size="16" fill="#fde047" text-anchor="middle">Revision v${nextVersionNumber} Ready</text>
      </svg>
    `)}`;
    setPreviewUrl(sampleSvg);
    setFileName(`revision-v${nextVersionNumber}.svg`);
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;

    try {
      setIsUploading(true);

      // 1. Upload raw file to Backblaze B2 via your Go backend
      const imageUrl = await uploadImageToB2(selectedFile);

      // 2. Pass the short B2 URL into your existing callbacks
      if (existingDeliverable) {
        onUploadNewVersion(existingDeliverable.id, imageUrl, releaseNote);
      } else {
        onCreateDeliverable({
          title,
          clientName,
          imageUrl,
          releaseNote,
          maxRounds,
        });
      }
    } catch (err) {
      console.error("Upload failed:", err);
      // setError(...) if you have an error state in the modal
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              {isNewVersionMode
                ? `Upload Revision v${nextVersionNumber}`
                : "Upload New Client Deliverable"}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {isNewVersionMode
                ? `Publishing v${nextVersionNumber} will lock v${
                    nextVersionNumber && nextVersionNumber - 1
                  } as read-only.`
                : "Create a new proofing room and generate a shareable client link."}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Dropzone */}
          <div>
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                processFile(e.dataTransfer.files?.[0]);
              }}
              className="group relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-6 text-center transition hover:border-indigo-400 hover:bg-indigo-50/30 cursor-pointer"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => processFile(e.target.files?.[0])}
              />
              {previewUrl ? (
                <div className="w-full space-y-2">
                  <img
                    src={previewUrl}
                    alt="Preview"
                    className="mx-auto h-36 w-full rounded-lg object-cover border border-slate-200"
                  />
                  <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-indigo-600">
                    <FileImage className="h-3.5 w-3.5" />
                    <span>{fileName} (Click to replace)</span>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white border border-slate-200 text-indigo-600 shadow-xs group-hover:scale-105 transition">
                    <UploadCloud className="h-5 w-5" />
                  </div>
                  <p className="mt-3 text-sm font-medium text-slate-700">
                    Click to upload or drag & drop artwork
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    PNG, JPG, WebP, or SVG up to 25MB
                  </p>
                </>
              )}
            </div>

            {!previewUrl && (
              <div className="mt-2 flex justify-end">
                <button
                  type="button"
                  onClick={useSampleGraphic}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Use sample v{nextVersionNumber} artwork for demo</span>
                </button>
              </div>
            )}
          </div>

          {!isNewVersionMode && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Deliverable Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Homepage Hero Banner"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Client Brand
                </label>
                <select
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                >
                  {clients.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {!isNewVersionMode && (
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Included Revision Rounds (Scope Guardrail)
              </label>
              <select
                value={maxRounds}
                onChange={(e) => setMaxRounds(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              >
                <option value={2}>2 Rounds Included</option>
                <option value={3}>3 Rounds Included</option>
                <option value={5}>5 Rounds Included</option>
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Version v{nextVersionNumber} Release Notes
            </label>
            <textarea
              rows={2}
              value={releaseNote}
              onChange={(e) => setReleaseNote(e.target.value)}
              placeholder={
                isNewVersionMode
                  ? "Describe what changed based on client pins..."
                  : "Briefly describe this draft for the client..."
              }
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          {error && (
            <p className="text-xs font-medium text-rose-600">{error}</p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 cursor-pointer"
            >
              {isNewVersionMode
                ? `Publish v${nextVersionNumber}`
                : "Create & Publish v1"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
