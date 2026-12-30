import type { ClientAccount } from "../types/revise";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

async function handleResponse<T>(res: Response): Promise<T> {
  if (res.status === 204) {
    return undefined as T;
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || data.error || "Request failed. Please try again.");
  }

  return data as T;
}

export const clientsService = {
  async getAll(agencySlug: string): Promise<ClientAccount[]> {
    const res = await fetch(`${API_BASE}/agencies/${agencySlug}/clients`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
    });
    return handleResponse<ClientAccount[]>(res);
  },

  async create(
    agencySlug: string,
    payload: Omit<ClientAccount, "id">,
  ): Promise<ClientAccount> {
    const res = await fetch(`${API_BASE}/agencies/${agencySlug}/clients`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(payload),
    });
    return handleResponse<ClientAccount>(res);
  },

  async update(
    agencySlug: string,
    clientId: string,
    payload: Partial<Omit<ClientAccount, "id">>,
  ): Promise<ClientAccount> {
    const res = await fetch(
      `${API_BASE}/agencies/${agencySlug}/clients/${clientId}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      },
    );
    return handleResponse<ClientAccount>(res);
  },
};