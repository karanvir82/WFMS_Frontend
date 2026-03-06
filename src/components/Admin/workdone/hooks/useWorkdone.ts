// hooks/useWorkDone.ts

import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  SubmitWorkDonePayload,
  WDSubmissionLockPayload,
  WDSubmissionRevertPayLoad,
  WorkDoneFilters,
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

export const useWorkDone = (
  filters: WorkDoneFilters,
  isSubmission?: boolean,
) => {
  return useQuery({
    queryKey: ["workdone", filters, isSubmission],

    queryFn: () =>
      isSubmission
        ? getWorkDoneSubmissionall(filters)
        : getWorkDoneAll(filters),

    retry: false,

    refetchOnWindowFocus: false,

    refetchOnReconnect: true,
  });
};

export function useSubmitWorkDone() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: SubmitWorkDonePayload[]) => submitWorkDoneMV(payload),

    onSuccess: (data) => {
      if (data?.code && data.code !== 200) {
        toast.error(data?.message || "Submission failed");

        return;
      }

      toast.success(data?.message || "Work Done submitted successfully");
      queryClient.invalidateQueries({
        queryKey: ["workdone"],
        exact: false,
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

export function useWdSubmissionAction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: WDSubmissionLockPayload) => lockWdSubmission(payload),

    onSuccess: (data) => {
      if (data?.code && data.code !== 200) {
        toast.error(data?.message || "Submission failed");
        return;
      }

      toast.success(data?.message || "Work Done submitted successfully");

          queryClient.invalidateQueries({
        queryKey: ["workdone"],
        exact: false,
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

export function useWdSubmissionRevert() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: WDSubmissionRevertPayLoad) =>
      revertWdSubmission(payload),

    onSuccess: (data) => {
      if (data?.code && data.code !== 200) {
        toast.error(data?.message || "Revert failed");
        return;
      }

      toast.success(data?.message || "Work Done Reverted successfully");

         queryClient.invalidateQueries({
        queryKey: ["workdone"],
        exact: false,
      });
    },

    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || error?.message || "Revert failed",
      );
    },

    retry: false,
  });
}
