import { uploadPOFile } from "@/lib/api/po/circleApi";
import { BulkUploadResponse } from "@/types/POBulkUpload";
import { useMutation } from "@tanstack/react-query";


export const useBulkUpload = () => {
  return useMutation<BulkUploadResponse, any, File>({
    mutationFn: (file: File) => uploadPOFile(file),
  });
};
