import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getWccAll, updateWccStatus } from "../api/wccApi";
import { UpdateWccStatusPayload, WccFilter } from "../types/wcc.types";
import { toast } from "sonner";

export const useWcc = (
  po_id: number,
  filters?: WccFilter
) => {
  return useQuery({
    queryKey: ["wcc", po_id, filters],

    queryFn: async() =>{const response=await getWccAll(po_id, filters);
      return response.data
    } ,

    enabled: !!po_id, // Only run query if po_id exists

    retry: false,

    refetchOnWindowFocus: false,

    refetchOnReconnect: true,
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
