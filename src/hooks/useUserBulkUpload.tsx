import { uploadUsersFile } from "@/lib/api/user/userApi";
import { BulkUploadResponse } from "@/types/BulkUpload";
import { useMutation } from "@tanstack/react-query";


export const useUsersBulkUpload = () => {
  return useMutation<BulkUploadResponse, any, File>({
    mutationFn: (file: File) => uploadUsersFile(file),
  });
};
