// hooks/useSitesByDate.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { UploadResponse, SitesByDateResponse } from "@/types/ReburismentForm";
import { createClaim, getSitesByDate, importBulkDisbursement, previewBulkDisbursement, uploadBulkDisbursementFile,  } from "@/lib/api/ReburismentForm/ReburismentFormApi";
import { toast } from "sonner";
import { ImportPayload, ImportResponse } from "@/types/BulkUpload";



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
retry: false,
        refetchOnWindowFocus: false,
   
  });
}

export function useCreateClaim(onSuccessCallback?: () => void) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: any) => createClaim(payload),

    onSuccess: () => {
      toast.success("Claim created successfully");

      queryClient.invalidateQueries({ queryKey: ["claims"] });

      onSuccessCallback?.();   // ✅ close form from component
    },

    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to create claim");
    },
  });
}


export const usePreviewReimbursementUpload = () => {
  return useMutation<ImportResponse, Error, ImportPayload>({
    mutationFn: previewBulkDisbursement,
    onSuccess: () => {
      toast.success("Preview generated successfully!");
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Preview failed");
    },
  });
};

export const useBulkDisbursementUpload = () => {
  return useMutation({
    mutationFn: uploadBulkDisbursementFile,
    onSuccess: () => {
      toast.success("File uploaded successfully!");
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "File upload failed");
    },
  });
};


export const useImportReimbursement = () => {
  return useMutation<ImportResponse, Error, ImportPayload>({
    mutationFn: importBulkDisbursement,
    onSuccess: () => {
      toast.success("Import successful!");
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Import failed");
    },
  });
};

export const useReimbursementUpload = () => {
  return {
    upload: useBulkDisbursementUpload(),
    preview: usePreviewReimbursementUpload(),
    import: useImportReimbursement(),
  };
};