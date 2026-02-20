import { uploadSitesFile } from "@/lib/api/Site/siteApi";
import { BulkUploadResponse } from "@/components/shared/bulk-upload/types";
import { useMutation } from "@tanstack/react-query";


export const useBulkUpload = () => {
  return useMutation<BulkUploadResponse, any, File>({
    mutationFn: (file: File) => uploadSitesFile(file),
  });
};
