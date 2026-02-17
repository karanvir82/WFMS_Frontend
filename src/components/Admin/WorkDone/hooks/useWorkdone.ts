// hooks/useWorkDone.ts

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { SubmitWorkDonePayload, WDSubmissionLockPayload, WorkAssignmentResponse } from "../types/workdone.types";
import { getWorkDoneAll, getWorkDoneSubmissionall, lockWdSubmission, submitWorkDoneMV } from "../api/workdoneApi";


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
    
        


  });
};

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

export function useSubmitWorkDone() {

  const queryClient = useQueryClient();

  return useMutation({

    mutationFn: (payload: SubmitWorkDonePayload[]) =>
      submitWorkDoneMV(payload),

    onSuccess: (data) => {

      toast.success(data.message || "Work Done submitted successfully");

      queryClient.invalidateQueries({
        queryKey: ["workdone"],
      });

    },

    onError: (error: any) => {

      toast.error(
        error?.response?.data?.message ||
        error?.message ||
        "Submission failed"
      );

    },
     retry: false,
     

  });

}

export function useWdSubmission() {

  const queryClient = useQueryClient();

  return useMutation({

    mutationFn: (payload: WDSubmissionLockPayload[]) =>
      lockWdSubmission(payload),

    onSuccess: (data) => {

      toast.success(data.message || "Work Done submitted successfully");

      queryClient.invalidateQueries({
        queryKey: ["workdone"],
      });

    },

    onError: (error: any) => {

      toast.error(
        error?.response?.data?.message ||
        error?.message ||
        "Submission failed"
      );

    },
     retry: false,
     

  });

}