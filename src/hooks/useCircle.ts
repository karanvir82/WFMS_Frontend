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

// Hook — useCircle (pagination optional, fetchAll supported)
export function useCircle(
  options?: {
    page?: number;
    limit?: number;
    fetchAll?: boolean; // If true, ignore pagination
  },
  callbacks: {
    onError?: (error: Error) => void;
    onSuccess?: (data: CircleResponse) => void;
  } = {}
) {
  const { page, limit, fetchAll = false } = options || {};

  return useQuery<CircleResponse, Error>({
    queryKey: ["circles", page, limit, fetchAll],
    queryFn: () => getCircle({ page, limit, fetchAll }),
    meta: callbacks,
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
  });
}

export function useCreateCircle(
  closeSideForm: () => void,
  setAlertModal: (val: any) => void
) {
  const queryClient = useQueryClient();

  return useMutation<CircleResponse, Error, any>({
    mutationKey: ["createCircle"],
    mutationFn: createCircle,

    onSuccess: async (data) => {
      // If backend returns code 400 or success false → show error, don't close form
      if (data?.code === 400 || data?.success === false) {
        setAlertModal({
          isOpen: true,
          message:
            data?.message ||
            "Failed to create circle. Please check input fields.",
          isError: true,
        });
        return; // Stop execution here
      }

      // Normal success flow
      await queryClient.invalidateQueries({ queryKey: ["circles"] });
      closeSideForm();
      setAlertModal({
        isOpen: true,
        message: data?.message || "Circle created successfully",
        isError: false,
      });
    },

    onError: (error: any) => {
      console.error("Create circle error:", error);
      setAlertModal({
        isOpen: true,
        message: error?.message || "Failed to create circle",
        isError: true,
      });
    },
  });
}

export function useDeleteCircle({
  setAlertModal,
  setDeleteConfirmOpen,
  setSelectedCircle,
}: {
  setAlertModal: (alert: {
    isOpen: boolean;
    message: string;
    isError: boolean;
  }) => void;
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
      setAlertModal({
        isOpen: true,
        message: "Circle deleted successfully",
        isError: false,
      });
    },

    onError: (error: any) => {
      console.error("Delete circle error:", error);
      setAlertModal({
        isOpen: true,
        message: "Failed to delete circle",
        isError: true,
      });
    },
  });
}

interface UseUpdateCircleProps {
  closeSideForm: () => void;
  setAlertModal: (val: {
    isOpen: boolean;
    message: string;
    isError: boolean;
  }) => void;
}

export function useUpdateCircle({
  closeSideForm,
  setAlertModal,
}: UseUpdateCircleProps) {
  const queryClient = useQueryClient();

  return useMutation<CircleResponse, Error, { circleId: number; payload: any }>(
    {
      mutationKey: ["updateCircle"],
      mutationFn: ({ circleId, payload }) => updateCircle(circleId, payload),

      onSuccess: async (data) => {
        await queryClient.invalidateQueries({ queryKey: ["circles"] });
        closeSideForm();
        setAlertModal({
          isOpen: true,
          message: data.message || "Circle updated successfully",
          isError: false,
        });
      },

      onError: (error) => {
        console.error("Update circle error:", error);
        setAlertModal({
          isOpen: true,
          message: "Failed to update circle",
          isError: true,
        });
      },
    }
  );
}

export function useViewCircle({
  setAlertModal,
  setIsSideFormLoading,
  setIsProcessing,
  openSideForm,
}: {
  setAlertModal: (val: {
    isOpen: boolean;
    message: string;
    isError: boolean;
  }) => void;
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
      setAlertModal({
        isOpen: true,
        message:
          "No Circle found. Please check your connection or try again later.",
        isError: true,
      });
    },

    onSettled: () => {
      setIsProcessing(false);
      setIsSideFormLoading(false);
    },
  });
}

export function useEditCircle({
  setAlertModal,
  setIsSideFormLoading,
  setIsProcessing,
  openSideForm,
}: {
  setAlertModal: (val: {
    isOpen: boolean;
    message: string;
    isError: boolean;
  }) => void;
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
      setAlertModal({
        isOpen: true,
        message: "Unable to load Circle details. Please try again later.",
        isError: true,
      });
    },

    onSettled: () => {
      setIsProcessing(false);
      setIsSideFormLoading(false);
    },
  });
}
