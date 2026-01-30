import { useMutation, useQueryClient } from "@tanstack/react-query";
import { applyLeaveApi } from "@/lib/api/leave/leaveApi";
import { ApplyLeavePayload, LeaveResponse } from "@/types/leave";

export function useApplyLeave(
  callbacks: {
    onError?: (error: Error) => void;
    onSuccess?: (data: LeaveResponse) => void;
  } = {}
) {
  const queryClient = useQueryClient();

  return useMutation<LeaveResponse, Error, ApplyLeavePayload>({
    mutationFn: (payload) => applyLeaveApi(payload),
    onSuccess: (data) => {
      // Invalidate relevant queries (e.g., if you have a list of leaves or attendance)
      queryClient.invalidateQueries({ queryKey: ["leaves"] });
      queryClient.invalidateQueries({ queryKey: ["attendance"] });

      if (callbacks.onSuccess) {
        callbacks.onSuccess(data);
      }
    },
    onError: (error) => {
      console.error("[useApplyLeave] Error:", error);
      if (callbacks.onError) {
        callbacks.onError(error);
      }
    },
    retry: false,
  });
}