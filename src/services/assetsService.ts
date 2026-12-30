import type {
  Deliverable,
  CreateDeliverablePayload,
  UploadVersionPayload,
} from "../types/revise";

const API_BASE = "/api";

async function handleResponse<T>(res: Response): Promise<T> {
  if (res.status === 204) {
    return undefined as T;
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      data.message || data.error || "Request failed. Please try again.",
    );
  }

  return data as T;
}

export const assetsService = {
  async getAll(agencySlug: string): Promise<Deliverable[]> {
    const res = await fetch(`${API_BASE}/agencies/${agencySlug}/assets`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
    });
    return handleResponse<Deliverable[]>(res);
  },

  async create(
    agencySlug: string,
    payload: CreateDeliverablePayload,
  ): Promise<Deliverable> {
    const res = await fetch(`${API_BASE}/agencies/${agencySlug}/assets`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(payload),
    });
    return handleResponse<Deliverable>(res);
  },

  async uploadNewVersion(
    deliverableId: string,
    payload: UploadVersionPayload,
  ): Promise<Deliverable> {
    const res = await fetch(`${API_BASE}/assets/${deliverableId}/versions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(payload),
    });
    return handleResponse<Deliverable>(res);
  },
};