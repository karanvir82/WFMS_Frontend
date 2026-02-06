import { getClaimsBySite, postClaimApprove } from "@/lib/api/Reburisment_workDetail/ReburismentWorkDetailApi";
import { ApproveClaimRequest, ApproveClaimResponse, ApproveClaimsPayload, ClaimSiteResponse } from "@/types/reburisment_workDetail";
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
    refetchOnWindowFocus: false,
    retry: false,
  });
}

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";


interface UseClaimApproveOptions {
  onSuccess?: (data: ApproveClaimResponse) => void;
  onError?: (error: Error) => void;
}

export function useClaimApprove(
  callbacks: UseClaimApproveOptions = {}
) {
  const queryClient = useQueryClient();

  // Update mutation function to accept array
  return useMutation<ApproveClaimResponse, Error, ApproveClaimsPayload>({
    mutationFn: (payload) => postClaimApprove(payload), // Make sure this endpoint accepts array
    
    onSuccess: (data) => {
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: ["claims"] });
      queryClient.invalidateQueries({ queryKey: ["claimsBySite"] });
      
      // Show toast notification
      if (data.success) {
        toast.success(data.message || "Claim approved successfully");
      } else {
        toast.error(data.message || "Failed to approve claim");
      }
      
      callbacks.onSuccess?.(data);
    },
    
    onError: (error) => {
      toast.error(error.message || "Failed to approve claim");
      callbacks.onError?.(error);
    },
  });
}


