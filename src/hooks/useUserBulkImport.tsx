import { useMutation } from "@tanstack/react-query";
import httpClient from "@/lib/api/httpClient";
import { ImportPayload, ImportResponse } from "@/types/userBulkUpload";


export const useUsersBulkImport = () => {
  return useMutation<ImportResponse, Error, ImportPayload>({
    mutationFn: async (payload: ImportPayload) => {
      const response = await httpClient.post<ImportResponse>(
        "/employee/bulk/import",
        payload
      );

      return response.data;
    },
  });
};
