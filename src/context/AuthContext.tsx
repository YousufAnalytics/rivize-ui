import React, { createContext, useContext, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  authService,
  type AuthResponse,
  type LoginPayload,
  type RegisterPayload,
} from "../services/authService";

interface AuthContextValue {
  user: AuthResponse["user"] | null;
  agency: AuthResponse["agency"] | null;
  login: (payload: LoginPayload) => Promise<AuthResponse>;
  register: (payload: RegisterPayload) => Promise<AuthResponse>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<AuthResponse["user"] | null>(null);
  const [agency, setAgency] = useState<AuthResponse["agency"] | null>(null);

  const setSession = (data: AuthResponse) => {
    setUser(data.user);
    setAgency(data.agency);
    // Seed React Query cache so the dashboard renders instantly with 0 extra fetches
    queryClient.setQueryData(["clients", data.agency.slug], data.clients || []);
    return data;
  };

  const login = async (payload: LoginPayload) => {
    const data = await authService.login(payload);
    return setSession(data);
  };

  const register = async (payload: RegisterPayload) => {
    const data = await authService.register(payload);
    return setSession(data);
  };

  const logout = () => {
    setUser(null);
    setAgency(null);
    // Wipe all cached server data from RAM immediately on logout
    queryClient.clear();
  };

  return (
    <AuthContext.Provider value={{ user, agency, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};
