import httpClient from "@/lib/api/httpClient";
import { ImportPayload, ImportResponse } from "@/components/shared/bulk-upload/types";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

export const usePreviewBulkUpload = () => {
  return useMutation<ImportResponse, Error, ImportPayload>({
    mutationFn: async (payload) => {
      const response = await httpClient.post<ImportResponse>(
        "/site/bulk/preview",
        payload
      );

      return response.data;
    },
    onSuccess: () => {
      toast.success("Preview generated successfully!");
    },
  });
};
