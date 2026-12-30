import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { clientsService } from "../services/clientsService";
import type { ClientAccount } from "../types/revise";

export function useClients(agencySlug: string) {
  return useQuery({
    queryKey: ["clients", agencySlug],
    queryFn: () => clientsService.getAll(agencySlug),
    enabled: Boolean(agencySlug),
  });
}

export function useCreateClient(agencySlug: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: Omit<ClientAccount, "id">) =>
      clientsService.create(agencySlug, payload),
    onSuccess: () => {
      // Automatically refreshes ClientsPage, DeliverablesPage & AgencyLayout
      queryClient.invalidateQueries({ queryKey: ["clients", agencySlug] });
    },
  });
}
