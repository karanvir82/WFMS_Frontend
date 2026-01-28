// hooks/useSitesByDate.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { BulkUploadResponse, SitesByDateResponse } from "@/types/ReburismentForm";
import { createClaim, getSitesByDate, uploadBulkDisbursementFile } from "@/lib/api/ReburismentForm/ReburismentFormApi";
import { toast } from "sonner";



interface UseSitesByDateOptions {
  enabled?: boolean;
}

export function useSitesByDate(
  date: string,
  options?: UseSitesByDateOptions
) {
  return useQuery<SitesByDateResponse>({
    queryKey: ["sites-by-date", date],
    queryFn: () => getSitesByDate(date),
    enabled: !!date && options?.enabled !== false,

   
  });
}

export function useCreateClaim() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: any) => createClaim(payload), // Fixed syntax error
    onSuccess: () => {
      toast.success("Claim created successfully");
      queryClient.invalidateQueries({ queryKey: ["claims"] });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to create claim");
    },
  });
}

export const useBulkDisbursementUpload = () => {
  return useMutation<BulkUploadResponse, any, File>({
    mutationFn: (file: File) => uploadBulkDisbursementFile(file),
  });
};
