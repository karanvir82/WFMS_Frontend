import { uploadSitesFile } from "@/lib/api/Site/siteApi";
import { BulkUploadResponse } from "@/types/BulkUpload";
import { useMutation } from "@tanstack/react-query";


export const useBulkUpload = () => {
  return useMutation<BulkUploadResponse, any, File>({
    mutationFn: (file: File) => uploadSitesFile(file),
  });
};
