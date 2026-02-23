// hooks/useWorkDone.ts

import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  SubmitWorkDonePayload,
  WDSubmissionLockPayload,
 
} from "../types/workdone.types";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  getWorkDoneAll,
  getWorkDoneSubmissionall,
  lockWdSubmission,
  revertWdSubmission,
  submitWorkDoneMV,
} from "../api/workdoneApi";

export const useWorkDone = ({
  page,
  limit,
  isSubmission,
}: {
  page: number;
  limit: number;
  isSubmission?: boolean;
}) => {
  return useQuery({
    queryKey: ["workdone", page, limit, isSubmission],

    queryFn: () =>
      isSubmission
        ? getWorkDoneSubmissionall({ page, limit })
        : getWorkDoneAll({ page, limit }),

     retry: false,

    refetchOnWindowFocus: false,

    refetchOnReconnect: true,
 

 placeholderData: (prev) => prev,
  });
};


export function useSubmitWorkDone() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: SubmitWorkDonePayload[]) => submitWorkDoneMV(payload),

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

export function useWdSubmissionAction(action: "lock" | "revert") {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: WDSubmissionLockPayload) =>
      action === "lock"
        ? lockWdSubmission(payload)
        : revertWdSubmission(payload),

    onSuccess: (data) => {
      toast.success(
        data?.message ||
          (action === "lock"
            ? "Work Done submitted successfully"
            : "Work Done reverted successfully"),
      );

      queryClient.invalidateQueries({
        queryKey: ["workdone"],
      });
    },

    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          (action === "lock" ? "Submission failed" : "Revert failed"),
      );
    },

    retry: false,
  });
}
