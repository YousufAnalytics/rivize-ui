import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Plus, Mail, ArrowUpRight, Users, Loader2 } from "lucide-react";
import { useClients, useCreateClient } from "../hooks/useClients";
import type { ClientAccount } from "../types/revise";

export default function ClientsPage() {
  const { agencySlug = "digisoc" } = useParams();
  const navigate = useNavigate();

  // Fetch clients from API via React Query
  const {
    data: clients = [],
    isLoading,
    isError,
    error,
  } = useClients(agencySlug);
  const createClient = useCreateClient(agencySlug);

  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [includedRounds, setIncludedRounds] = useState(3);
  const [formError, setFormError] = useState("");

  const hasNoClients = !isLoading && clients.length === 0;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setFormError("");

    const payload: Omit<ClientAccount, "id"> = {
      name: name.trim(),
      contactName: contactName.trim() || "Client Stakeholder",
      contactEmail: contactEmail.trim() || "client@company.com",
      includedRounds,
    };

    try {
      await createClient.mutateAsync(payload);
      setName("");
      setContactName("");
      setContactEmail("");
      setIncludedRounds(3);
      setShowAdd(false);
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Could not create client. Please try again.",
      );
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-24 flex justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Clients &amp; Brands
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Organize proofing rooms by client account and manage revision round
            limits.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-500 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Add Client</span>
        </button>
      </div>

      {/* API Fetch Error */}
      {isError && (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error instanceof Error
            ? error.message
            : "Failed to load clients from the server."}
        </div>
      )}

      {/* Add Client Form */}
      {showAdd && (
        <form
          onSubmit={handleCreate}
          className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
        >
          {formError && (
            <div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              type="text"
              placeholder="Brand / Client Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              required
            />
            <input
              type="text"
              placeholder="Contact Person"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
            <input
              type="email"
              placeholder="Contact Email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
            <div className="flex gap-2">
              <select
                value={includedRounds}
                onChange={(e) => setIncludedRounds(Number(e.target.value))}
                className="rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              >
                <option value={2}>2 Rounds</option>
                <option value={3}>3 Rounds</option>
                <option value={5}>5 Rounds</option>
              </select>
              <button
                type="submit"
                disabled={createClient.isPending}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
              >
                {createClient.isPending && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                )}
                <span>Save</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Empty State */}
      {hasNoClients && !showAdd && (
        <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <Users className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-semibold text-slate-900">
            No clients yet
          </h2>
          <p className="mt-1.5 max-w-sm text-sm text-slate-500">
            Add your first client account to start uploading assets and sharing
            magic links.
          </p>
          <button
            type="button"
            onClick={() => setShowAdd(true)}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-500 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Add First Client</span>
          </button>
        </div>
      )}

      {/* Clients Grid */}
      {!hasNoClients && (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          {clients.map((client) => (
            <div
              key={client.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-base font-bold text-indigo-600">
                    {client.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                    {client.includedRounds} Rounds Included
                  </span>
                </div>

                <h3 className="mt-4 text-base font-semibold text-slate-900">
                  {client.name}
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  {client.contactName}
                </p>
                <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                  <Mail className="h-3.5 w-3.5" />
                  <span>{client.contactEmail}</span>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                <span className="text-xs text-slate-500">
                  Proofing Workspace
                </span>
                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      `/${agencySlug}?client=${encodeURIComponent(client.name)}`,
                    )
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 transition hover:text-indigo-700 cursor-pointer"
                >
                  <span>Open Assets</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
