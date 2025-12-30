import httpClient from "@/lib/api/httpClient";
import { ImportPayload, ImportResponse } from "@/types/POBulkUpload";
import { useMutation } from "@tanstack/react-query";


export const useImportPO = () => {
  return useMutation<ImportResponse, any, ImportPayload>({
    mutationFn: async (payload: ImportPayload) => {
      const response = await httpClient.post("/po/bulk/import", payload);
      return response.data as ImportResponse;
    },
  });
};

