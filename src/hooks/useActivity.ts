import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createActivity,
  getActivitiesByPoType,
  getActivity,
} from "@/lib/api/activity/activityApi";
import { CreateActivityResponse } from "@/types/activity";

export function useActivity(enabled: boolean = true) {
  return useQuery<CreateActivityResponse, Error>({
    queryKey: ["activities"],
    queryFn: async () => {
      try {
        return await getActivity();
      } catch (error: any) {
        console.error("Error fetching activities:", error.message || error);
        throw error;
      }
    },
    enabled,
    retry: false,
        refetchOnWindowFocus: false,
  });
}

export function useCreateActivity(options?: { onSuccess?: () => void }) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (name: string) => createActivity(name),

    onSuccess: (response) => {
      console.log("Activity created successfully");
      queryClient.invalidateQueries({ queryKey: ["activities"] });
      if (options?.onSuccess) options.onSuccess();
    },

    onError: (error: any) => {
      console.error("Error creating activity:", error);
      alert("Failed to create activity. Please try again.");
    },
    retry: false,
  });
}
export function useActivitiesByPoType(
  poId?: number,
  typeId?: number,
  enabled: boolean = true
) {
  return useQuery<CreateActivityResponse, Error>({
    queryKey: ["activities", poId, typeId],
    queryFn: async () => {
      if (!poId || !typeId) {
        throw new Error("PO ID and Type ID are required");
      }

      const res = await getActivitiesByPoType(poId, typeId);

      // ✅ Since res.data is an array, handle it accordingly
      const activities = Array.isArray(res.data) ? res.data : [];

      const normalized: CreateActivityResponse = {
        code: res.code ?? 200,
        message: res.message ?? "Activities fetched successfully.",
        success: res.success ?? true,
        data: {
          page: 1,
          page_size: activities.length,
          total_count: activities.length,
          total_records: activities.length,
          total_pages: 1,
          activities,
        },
      };

      console.log("✅ Normalized activities response:", normalized);
      return normalized;
    },
    enabled: enabled && !!poId && !!typeId,
    retry: false,
        refetchOnWindowFocus: false,
  });
}
