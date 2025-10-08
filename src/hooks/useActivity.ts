import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createActivity,
  getActivitiesByProjectType,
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
  });
}

export function useActivitiesByProjectType(
  projectId?: number,
  typeId?: number,
  enabled: boolean = true
) {
  return useQuery<CreateActivityResponse, Error>({
    queryKey: ["activities", projectId, typeId],
    queryFn: async () => {
      if (!projectId || !typeId)
        throw new Error("Project ID and Type ID are required");

      const res = await getActivitiesByProjectType(projectId, typeId);

      // Normalize response so UI never breaks even if backend sends unexpected shape
      const normalized: CreateActivityResponse = {
        code: res.code ?? 200,
        message: res.message ?? "Activities fetched successfully.",
        success: res.success ?? true,
        data: Array.isArray(res.data?.activities)
          ? res.data
          : {
              page: 1,
              page_size: res.data?.activities ?? 0,
              total_count: res.data?.activities ?? 0,
              total_records: res.data?.activities ?? 0,
              total_pages: 1,
              activities: res.data?.activities ?? [],
            },
      };

      return normalized;
    },
    enabled: enabled && !!projectId && !!typeId,
  });
}
