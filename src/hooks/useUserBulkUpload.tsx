import { uploadUsersFile } from "@/lib/api/user/userApi";
import { BulkUploadResponse } from "@/components/shared/bulk-upload/types";
import { useMutation } from "@tanstack/react-query";


export const useUsersBulkUpload = () => {
  return useMutation<BulkUploadResponse, any, File>({
    mutationFn: (file: File) => uploadUsersFile(file),
  });
};
