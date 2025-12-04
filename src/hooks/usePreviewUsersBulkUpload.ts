import httpClient from "@/lib/api/httpClient";
import { ImportPayload, ImportResponse } from "@/types/userBulkUpload";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

export const usePreviewUsersBulkUpload = () => {
  return useMutation<ImportResponse, Error, ImportPayload>({
    mutationFn: async (payload) => {
      const response = await httpClient.post<ImportResponse>(
        "/employee/bulk/preview",
        payload
      );

      return response.data;
    },
    onSuccess: () => {
      toast.success("Preview generated successfully!");
    },
    onError: (err: any) => {
      toast.error(err?.message || "Preview failed.");
    }
  });
};
