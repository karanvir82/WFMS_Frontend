import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { CircleResponse } from "@/types/circle";
import {
  getCircle,
  getCircleById,
  getCirclesByProject,
  createCircle,
  deleteCircle,
  updateCircle,
} from "@/lib/api/po/circleApi";
import { toast } from "sonner";

// Hook — useCircle (pagination optional, fetchAll supported)
export function useCircle(
  options?: {
    page?: number;
    limit?: number;
    is_all?: boolean;
    enabled?: boolean;
      search?: string;
  },
  callbacks: {
    onError?: (error: Error) => void;
    onSuccess?: (data: CircleResponse) => void;
  } = {}
) {
  const { page, limit, is_all = false, enabled = true ,search} = options || {};

  return useQuery<CircleResponse, Error>({
    queryKey: ["circles", page, limit, is_all, search],
    queryFn: () => getCircle({ page, limit, is_all, search }),
    enabled,
    meta: callbacks,
    retry: false,
        refetchOnWindowFocus: false,
  });
}
export function useCirclesByProject(projectId?: number) {
  return useQuery<CircleResponse, Error>({
    queryKey: ["circles", projectId],

    queryFn: async () => {
      if (!projectId) throw new Error("Project ID is required");

      const res = await getCirclesByProject(projectId);

      // 🧠 Normalize response shape
      const normalized: CircleResponse = {
        code: res.code ?? 200,
        message: res.message ?? "Circles fetched successfully.",
        success: res.success ?? true,
        data: Array.isArray(res.data)
          ? {
              page: 1,
              page_size: res.data.length,
              total_count: res.data.length,
              total_records: res.data.length,
              total_pages: 1,
              circles: res.data,
            }
          : res.data, // if already matches expected structure
      };

      return normalized;
    },

    enabled: !!projectId, // only runs if projectId is defined
    refetchOnWindowFocus: false,
    retry: false,
  });
}

export function useCreateCircle(
  closeSideForm: () => void,
  resetSorting?: () => void // Add optional reset sorting callback
) {
  const queryClient = useQueryClient();

  return useMutation<CircleResponse, Error, any>({
    mutationKey: ["createCircle"],
    mutationFn: createCircle,

    onSuccess: async (data) => {
      // If backend returns code 400 or success false → show error, don't close form
      if (data?.code === 400 || data?.success === false) {
        toast.error(
          data?.message || "Failed to create circle. Please check input fields."
        );
        return; // Stop execution here
      }

      // Normal success flow
      await queryClient.invalidateQueries({ queryKey: ["circles"] });
      closeSideForm();

      // Reset sorting if callback provided
      if (resetSorting) {
        resetSorting();
      }

      toast.success(data?.message || "Circle created successfully");
    },

    onError: (error: any) => {
      console.error("Create circle error:", error);
      toast.error(error?.message || "Failed to create circle");
    },
    retry: false,
  });
}

export function useDeleteCircle({
  setDeleteConfirmOpen,
  setSelectedCircle,
}: {
  setDeleteConfirmOpen: (open: boolean) => void;
  setSelectedCircle: (circle: any) => void;
}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (circleId: number) => deleteCircle(circleId),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["circles"] });
      setDeleteConfirmOpen(false);
      setSelectedCircle(null);

      toast.success("Circle deleted successfully");
    },

    onError: (error: any) => {
      console.error("Delete circle error:", error);

      toast.error(
        error?.message || "Failed to delete circle. Please try again later."
      );
    },
    retry: false,
  });
}

interface UseUpdateCircleProps {
  closeSideForm: () => void;
}

export function useUpdateCircle({ closeSideForm }: UseUpdateCircleProps) {
  const queryClient = useQueryClient();

  return useMutation<CircleResponse, Error, { circleId: number; payload: any }>(
    {
      mutationKey: ["updateCircle"],
      mutationFn: ({ circleId, payload }) => updateCircle(circleId, payload),

      onSuccess: async (data) => {
        if (
          data?.code === 400 &&
          data?.message?.includes("No changes detected")
        ) {
          toast.info(data.message || "No changes detected");
        } else if (data?.success) {
          toast.success(data?.message || "Circle updated successfully");
          await queryClient.invalidateQueries({ queryKey: ["circles"] });
          closeSideForm();
        } else {
          toast.error(data?.message || "Failed to update Circle.");
        }
      },

      onError: (error) => {
        console.error("Update circle error:", error);

        toast.error(
          error?.message || "Failed to update circle. Please try again later."
        );
      },
      retry: false,
    }
  );
}

export function useViewCircle({
  setIsSideFormLoading,
  setIsProcessing,
  openSideForm,
}: {
  setIsSideFormLoading: (val: boolean) => void;
  setIsProcessing: (val: boolean) => void;
  openSideForm: (mode: "view" | "edit", data: any) => void;
}) {
  return useMutation({
    mutationFn: (circleId: number) => getCircleById(circleId),

    onMutate: () => {
      setIsSideFormLoading(true);
      setIsProcessing(true);
    },

    onSuccess: (response) => {
      if (response && (response as any).data) {
        openSideForm("view", (response as any).data);
      } else {
        throw new Error("No circle data found.");
      }
    },

    onError: (error: any) => {
      console.error("View circle error:", error);

      toast.error(
        error?.message ||
          "No Circle found. Please check your connection or try again later."
      );
    },

    onSettled: () => {
      setIsProcessing(false);
      setIsSideFormLoading(false);
    },
    retry: false,
  });
}

export function useEditCircle({
  setIsSideFormLoading,
  setIsProcessing,
  openSideForm,
}: {
  setIsSideFormLoading: (val: boolean) => void;
  setIsProcessing: (val: boolean) => void;
  openSideForm: (mode: "view" | "edit", data: any) => void;
}) {
  return useMutation({
    mutationFn: (circleId: number) => getCircleById(circleId),

    onMutate: () => {
      setIsSideFormLoading(true);
      setIsProcessing(true);
    },

    onSuccess: (response) => {
      if (response && (response as any).data) {
        openSideForm("edit", (response as any).data);
      } else {
        throw new Error("Failed to fetch circle details.");
      }
    },

    onError: (error: any) => {
      console.error("Edit circle error:", error);

      toast.error(
        error?.message ||
          "Unable to load Circle details. Please try again later."
      );
    },

    onSettled: () => {
      setIsProcessing(false);
      setIsSideFormLoading(false);
    },
    retry: false,
  });
}
