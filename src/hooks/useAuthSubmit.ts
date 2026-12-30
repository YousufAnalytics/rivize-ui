import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { AuthResponse } from "../services/authService";

export function useAuthSubmit<TPayload>(
  action: (payload: TPayload) => Promise<AuthResponse>,
) {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent, payload: TPayload) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await action(payload);
      navigate(`/${data.agency.slug}`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to reach the server. Please check your connection.",
      );
    } finally {
      setLoading(false);
    }
  };

  return { handleSubmit, error, loading };
}