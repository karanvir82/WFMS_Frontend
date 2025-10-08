import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createActivity } from "@/lib/api/activity/activityApi";

export function useCreateActivity(options?: { onSuccess?: () => void }) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (name: string) => createActivity(name),

    onSuccess: (response) => {
      console.log("🎉 Activity created successfully:", response.data);

      // ✅ Invalidate cached queries so UI updates automatically
      queryClient.invalidateQueries({ queryKey: ["activities"] });

      // ✅ Trigger extra callback (e.g., manual refetch)
      if (options?.onSuccess) options.onSuccess();
    },

    onError: (error: any) => {
      console.error("❌ Error creating activity:", error);
      alert("Failed to create activity. Please try again.");
    },
  });
}
