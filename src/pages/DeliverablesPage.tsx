import { useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Search, Users, FileImage, Loader2, X } from "lucide-react";
import type { Deliverable, DeliverableStatus } from "../types/revise";
import DeliverableCard from "../components/agency/DeliverableCard";
import UploadVersionModal from "../components/agency/UploadVersionModal";
import { useClients } from "../hooks/useClients";
import { assetsService } from "../services/assetsService";

type FilterTab = "All" | DeliverableStatus;

const STATUS_TABS: FilterTab[] = [
  "All",
  "In Review",
  "Changes Requested",
  "Approved",
];

export default function DeliverablesPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { agencySlug = "digisoc" } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  // Active client filter from URL (?client=...)
  const activeClient = searchParams.get("client") || "";

  const [activeTab, setActiveTab] = useState<FilterTab>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [targetDeliverable, setTargetDeliverable] =
    useState<Deliverable | null>(null);

  // 1. Fetch clients via React Query
  const {
    data: clients = [],
    isLoading: isLoadingClients,
    isError: isClientsError,
  } = useClients(agencySlug);

  // 2. Fetch assets via React Query (only once at least 1 client exists)
  const {
    data: allAssets = [],
    isLoading: isLoadingAssets,
    isError: isAssetsError,
  } = useQuery({
    queryKey: ["assets", agencySlug],
    queryFn: () => assetsService.getAll(agencySlug),
    enabled: Boolean(agencySlug) && clients.length > 0,
  });

  // 3. Mutations for creating an asset & uploading a new version
  const createAssetMutation = useMutation({
    mutationFn: (params: {
      title: string;
      clientName: string;
      imageUrl: string;
      releaseNote: string;
      maxRounds: number;
    }) => assetsService.create(agencySlug, params),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["assets", agencySlug] });
      queryClient.invalidateQueries({ queryKey: ["activities", agencySlug] });
      setIsUploadOpen(false);
    },
  });

  const uploadVersionMutation = useMutation({
    mutationFn: (params: {
      deliverableId: string;
      imageUrl: string;
      releaseNote: string;
    }) =>
      assetsService.uploadNewVersion(params.deliverableId, {
        imageUrl: params.imageUrl,
        releaseNote: params.releaseNote,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["assets", agencySlug] });
      queryClient.invalidateQueries({ queryKey: ["activities", agencySlug] });
      setIsUploadOpen(false);
    },
  });

  // --- State 1: Loading ---
  if (isLoadingClients || (clients.length > 0 && isLoadingAssets)) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-24 flex justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
      </div>
    );
  }

  // --- Error State ---
  if (isClientsError || isAssetsError) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-8">
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          Could not load workspace data. Please refresh the page.
        </div>
      </div>
    );
  }

  // --- State 2: No clients yet -> hide noise & guide straight to Clients ---
  if (clients.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-16">
        <div className="flex min-h-[400px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <Users className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-semibold text-slate-900">
            No clients yet
          </h2>
          <p className="mt-1.5 max-w-sm text-sm text-slate-500">
            Go to the Clients page and create your first client before uploading
            assets for review.
          </p>
          <button
            type="button"
            onClick={() => navigate(`/${agencySlug}/clients`)}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-500 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Go to Clients</span>
          </button>
        </div>
      </div>
    );
  }

  // Scope assets to active client if selected via URL (?client=...)
  const scopedAssets = activeClient
    ? allAssets.filter((item) => item.clientName === activeClient)
    : allAssets;

  const hasNoAssetsInScope = scopedAssets.length === 0;

  const filtered = scopedAssets.filter((item) => {
    const matchesTab = activeTab === "All" || item.status === activeTab;
    const matchesSearch =
      !searchQuery ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.clientName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const counts: Record<FilterTab, number> = {
    All: scopedAssets.length,
    "In Review": scopedAssets.filter((d) => d.status === "In Review").length,
    "Changes Requested": scopedAssets.filter(
      (d) => d.status === "Changes Requested",
    ).length,
    Approved: scopedAssets.filter((d) => d.status === "Approved").length,
  };

  const openNewUpload = () => {
    setTargetDeliverable(null);
    setIsUploadOpen(true);
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      {/* Top Bar: Search + Upload */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full">
        <div className="relative flex-1 min-w-0">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            disabled={hasNoAssetsInScope}
            placeholder="Search assets..."
            className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none disabled:bg-slate-50 disabled:cursor-not-allowed"
          />
        </div>

        <button
          type="button"
          onClick={openNewUpload}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-500 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Upload New Asset</span>
        </button>
      </div>

      {/* Filter Pills + Active Client Pill */}
      {!hasNoAssetsInScope && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            {STATUS_TABS.map((tab) => {
              const active = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`shrink-0 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? "bg-slate-900 text-white shadow-xs"
                      : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <span>{tab}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] leading-none ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {counts[tab]}
                  </span>
                </button>
              );
            })}
          </div>

          {activeClient && (
            <button
              type="button"
              onClick={() => setSearchParams({})}
              title="Clear client filter"
              className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 transition hover:bg-indigo-100 cursor-pointer"
            >
              <span>Client: {activeClient}</span>
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      )}

      {/* State 3: Clients exist, but 0 assets uploaded yet */}
      {hasNoAssetsInScope ? (
        <div className="mt-8 flex min-h-[340px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <FileImage className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-semibold text-slate-900">
            {activeClient ? `No assets for ${activeClient}` : "No assets yet"}
          </h2>
          <p className="mt-1.5 max-w-sm text-sm text-slate-500">
            Upload your first design, mockup, or proof to generate a magic link
            and start collecting client feedback.
          </p>
          <div className="mt-6 flex items-center gap-3">
            <button
              type="button"
              onClick={openNewUpload}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-500 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Upload First Asset</span>
            </button>
            {activeClient && (
              <button
                type="button"
                onClick={() => setSearchParams({})}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 cursor-pointer"
              >
                Show all clients
              </button>
            )}
          </div>
        </div>
      ) : filtered.length === 0 ? (
        /* State 4: Assets exist, but search/status filter returned 0 results */
        <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-sm font-medium text-slate-700">
            No assets match your current filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveTab("All");
              setSearchQuery("");
            }}
            className="mt-2 text-xs font-semibold text-indigo-600 hover:underline cursor-pointer"
          >
            Clear all filters
          </button>
        </div>
      ) : (
        /* Assets Grid */
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => (
            <DeliverableCard
              key={item.id}
              deliverable={item}
              agencySlug={agencySlug}
              onUploadNewVersion={(d) => {
                setTargetDeliverable(d);
                setIsUploadOpen(true);
              }}
            />
          ))}
        </div>
      )}

      {/* Upload Modal */}
      {isUploadOpen && (
        <UploadVersionModal
          isOpen={isUploadOpen}
          onClose={() => setIsUploadOpen(false)}
          clients={clients}
          existingDeliverable={targetDeliverable}
          onCreateDeliverable={(params) =>
            createAssetMutation.mutate({
              ...params,
              clientName: params.clientName ?? clients[0]?.name ?? "",
            })
          }
          onUploadNewVersion={(deliverableId, imageUrl, releaseNote) =>
            uploadVersionMutation.mutate({
              deliverableId,
              imageUrl,
              releaseNote,
            })
          }
        />
      )}
    </div>
  );
}
