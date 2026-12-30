const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

export interface RegisterPayload {
  agencyName: string;
  fullName: string;
  email: string;
  password: string;
}


export interface LoginPayload {
  email: string;
  password: string;
}
export interface AuthResponse {
  user: { id: string; fullName: string; email: string; role: string };
  agency: { id: string; name: string; slug: string };
  clients: { id: string; name: string }[];
  token?: string; // only needed if not using HttpOnly cookies yet
}

export const authService = {
  async register(payload: RegisterPayload): Promise<AuthResponse> {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include", // sends/receives HttpOnly cookies automatically
      body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(
        data.message || data.error || "Could not create your workspace.",
      );
    }

    return data;
  },


  async login(payload: LoginPayload): Promise<AuthResponse> {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || data.error || "Invalid email or password.");
  }

  return data;
}
};