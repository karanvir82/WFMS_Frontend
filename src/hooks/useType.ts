import { createType, getType } from "@/lib/api/typeApi";
import { TypeResponse } from "@/types/type";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useType(enabled: boolean = true) {
  return useQuery<TypeResponse, Error>({
    queryKey: ["types"],
    queryFn: async () => {
      try {
        return await getType();
      } catch (error: any) {
        console.error("Error fetching types:", error.message || error);
        throw error;
      }
    },
    enabled,
  });
}

/**
 * Custom hook for creating a new Type.
 * Triggers a POST request and refetches types on success.
 */
export function useCreateType(options?: { onSuccess?: () => void }) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (name: string) => createType(name),
    onSuccess: (response) => {
      console.log("🎉 Type created successfully:", response.data);
      queryClient.invalidateQueries({ queryKey: ["types"] });
      if (options?.onSuccess) options.onSuccess();
    },
    onError: (err: any) => {
      console.error("❌ Error in useCreateType:", err);
    },
  });
}
