import { useMutation } from "@tanstack/react-query";
import httpClient from "@/lib/api/httpClient";
import { ImportPayload, ImportResponse } from "@/components/shared/bulk-upload/types";


export const useBulkImport = () => {
  return useMutation<ImportResponse, Error, ImportPayload>({
    mutationFn: async (payload: ImportPayload) => {
      const response = await httpClient.post<ImportResponse>(
        "/site/bulk/import",
        payload
      );

      return response.data;
    },
  });
};
