import { useQuery } from "@tanstack/react-query";

import { getClient } from "@/lib/api/client/clientApi";
import { ClientResponse } from "@/types/client";

export function useClient() {
  return useQuery<ClientResponse, Error>({
    queryKey: ["clients"],
    queryFn: getClient,
  });
}
