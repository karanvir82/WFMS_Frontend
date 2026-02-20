import httpClient from "@/lib/api/httpClient";
import { ImportPayload, ImportResponse } from "@/components/shared/bulk-upload/types";
import { useMutation } from "@tanstack/react-query";


export const useImportSites = () => {
  return useMutation<ImportResponse, any, ImportPayload>({
    mutationFn: async (payload: ImportPayload) => {
      const response = await httpClient.post("/site/bulk/import", payload);
      return response.data as ImportResponse;
    },
  });
};

