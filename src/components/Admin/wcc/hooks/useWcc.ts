import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getWccAll, importBulkWcc, previewBulkWcc, updateWccStatus, uploadBulkWccFile } from "../api/wccApi";
import { UpdateWccStatusPayload, UploadResponse, WccFilter } from "../types/wcc.types";
import { toast } from "sonner";
import httpClient from "@/lib/api/httpClient";
import { ImportPayload, ImportResponse } from "@/types/BulkUpload";

export const useWcc = (
  po_id: number,
  filters?: WccFilter
) => {
  return useQuery({
    queryKey: ["wcc", po_id, filters],

    queryFn: async() =>{const response=await getWccAll(po_id, filters);
      return response.data
    } ,

    enabled: !!po_id, // Only run query if po_id exists

    retry: false,

    refetchOnWindowFocus: false,

    refetchOnReconnect: true,
  });
};


export function useUpdateWccStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateWccStatusPayload) => updateWccStatus(payload),

    onSuccess: (data) => {
      toast.success(data.message || "WCC submitted successfully");

      queryClient.invalidateQueries({
        queryKey: ["wcc"],
      });
    },

    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || error?.message || "Submission failed",
      );
    },
    retry: false,
  });
}


export const useBulkWccUpload = () => {
  return useMutation({
    mutationFn: uploadBulkWccFile,
  });
};

export const usePreviewWccUpload = () => {
  return useMutation<ImportResponse, Error, ImportPayload>({
    mutationFn: previewBulkWcc,
    onSuccess: () => {
      toast.success("Preview generated successfully!");
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Preview failed");
    },
  });
};

export const useImportWcc = () => {
  return useMutation<ImportResponse, Error, ImportPayload>({
    mutationFn: importBulkWcc,
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Import failed");
    },
  });
};

export const useWccUpload = () => {
  return {
    upload: useBulkWccUpload(),
    preview:usePreviewWccUpload(),
    import: useImportWcc(),
  };
};