import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getWccAll, updateWccStatus } from "../api/wccApi";
import { UpdateWccStatusPayload } from "../types/wcc.types";
import { toast } from "sonner";

export const useWcc = ({ page, limit }: { page: number; limit: number }) => {
  return useQuery({
    queryKey: ["wcc", page, limit],

    queryFn: async () => {
      const response = await getWccAll({ page, limit });

      return response.data; // ✅ return only data
    },
    retry: false,

    refetchOnWindowFocus: false,

    refetchOnReconnect: true,

  

    placeholderData: (prev) => prev,
  });
};

export function useUpdateWccStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateWccStatusPayload) => updateWccStatus(payload),

    onSuccess: (data) => {
      toast.success(data.message || "Work Done submitted successfully");

      queryClient.invalidateQueries({
        queryKey: ["workdone"],
      });
    },

    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || error?.message || "Submission failed",
      );
    },
    retry: false,
  });
}
