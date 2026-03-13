import {
  createType,
  createWorkAssignment,
  getType,
  getTypesByPO,
  getTypesByProject,
} from "@/lib/api/typeApi";
import {
  CreateTypeResponse,
  WorkAssignRequest,
  WorkAssignResponse,
} from "@/types/type";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useType(enabled: boolean = true, search?: string) {
  return useQuery<CreateTypeResponse, Error>({
    queryKey: ["types", search],
    queryFn: async () => {
      try {
        return await getType({ search });
      } catch (error: any) {
        console.error("Error fetching types:", error.message || error);
        throw error;
      }
    },
    enabled,
    retry: false,
        refetchOnWindowFocus: false,
  });
}

export function useCreateType(options?: {
  onSuccess?: () => void;
  onError?: (message: string) => void;
}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createType,
    onSuccess: (data) => {
      if (data.success && data.code === 201) {
        queryClient.invalidateQueries({ queryKey: ["types"] });
        options?.onSuccess?.();
      } else {
        options?.onError?.(data.message || "Failed to create type");
      }
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message ||
        error.message ||
        "Error creating type";
      options?.onError?.(message);
    },
    retry: false,
  });
}

export function useTypesByPO(poId?: number, enabled: boolean = true) {
  return useQuery<CreateTypeResponse, Error>({
    queryKey: ["types-by-po", poId],
    queryFn: async () => {
      if (!poId) throw new Error("PO ID is required");

      const res = await getTypesByPO(poId);

      // Normalize response to always have a consistent structure
      const normalized: CreateTypeResponse = {
        code: res.code ?? 200,
        message: res.message ?? "Types fetched successfully.",
        success: res.success ?? true,
        data: Array.isArray(res.data)
          ? {
              page: 1,
              page_size: res.data.length,
              total_count: res.data.length,
              total_records: res.data.length,
              total_pages: 1,
              types: res.data, // array of Type
            }
          : res.data,
      };

      return normalized;
    },
    enabled: enabled && !!poId,
    retry: false,
        refetchOnWindowFocus: false,
  });
}
  
export function useCreateWorkAssignment() {
  const queryClient = useQueryClient();

  return useMutation<WorkAssignResponse, Error, WorkAssignRequest>({
    mutationKey: ["createWorkAssignment"],
    mutationFn: createWorkAssignment,

    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: ["workAssignments"] });
    },

    onError: (error) => {
      console.error("Create work assignment error:", error);
    },
    retry: false,
        
  });
}
