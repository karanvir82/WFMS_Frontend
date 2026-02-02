import { useQuery } from "@tanstack/react-query";
import { getAllClient, getClient } from "@/lib/api/client/clientApi";
import { ClientResponse } from "@/types/client";

export function useAllClients(enabled = true) { 
  return useQuery<ClientResponse, Error>({
    queryKey: ["clients", "all"],
    queryFn: async () => {
      return await getAllClient( true);
    },
    enabled,
    retry: false,
    refetchOnWindowFocus: false,
  });
}
