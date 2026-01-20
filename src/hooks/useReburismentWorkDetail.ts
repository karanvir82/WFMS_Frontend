import { getClaimsBySite } from "@/lib/api/Reburisment_workDetail/ReburismentWorkDetailApi";
import { ClaimSiteResponse } from "@/types/reburisment_workDetail";
import { useQuery } from "@tanstack/react-query";


export function useClaimsBySite(siteId: number | undefined) {
  return useQuery<ClaimSiteResponse, Error>({
    queryKey: ["claimsBySite", siteId],
    queryFn: () => {
      if (!siteId) {
        throw new Error("Site ID is required");
      }
      return getClaimsBySite(siteId);
    },
    enabled: !!siteId,
  });
}