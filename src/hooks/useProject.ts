import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getProject,
  getProjectsByClient,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
} from "@/lib/api/project/projectApi";

import { ProjectResponse } from "@/types/project";

export function useProject(
  enabled = true,
  page: number = 0,
  limit: number = 10
) {
  return useQuery<ProjectResponse, Error>({
    queryKey: ["projects", page, limit],
    queryFn: async () => {
      try {
        return await getProject(page, limit);
      } catch (error: any) {
        console.error("Error fetching projects:", error.message || error);
        throw error;
      }
    },
    enabled,
    // smooth pagination experience
  });
}

// hooks/useProject.ts
export function useProjectsByClient(clientId?: number) {
  return useQuery<ProjectResponse, Error>({
    queryKey: ["projects", clientId],

    queryFn: async () => {
      if (!clientId) throw new Error("Client ID is required");

      const res = await getProjectsByClient(clientId);

      //  Normalize the response to ensure consistent shape
      const normalized: ProjectResponse = {
        code: res.code ?? 200,
        message: res.message,
        success: res.success ?? true,
        data: Array.isArray(res.data)
          ? {
              page: 1,
              page_size: res.data.length,
              total_count: res.data.length,
              total_records: res.data.length,
              total_pages: 1,
              projects: res.data,
            }
          : res.data,
      };

      return normalized;
    },

    enabled: !!clientId, // only runs when clientId exists
  });
}

export function useCreateProject(
  closeSideForm: () => void,
  setAlertModal: (val: any) => void
) {
  const queryClient = useQueryClient();

  return useMutation<ProjectResponse, Error, any>({
    mutationKey: ["createProject"],
    mutationFn: createProject,

    onSuccess: async (data) => {
      //  Handle logical backend error even if HTTP status = 200
      if (data?.code === 400 || data?.success === false) {
        setAlertModal({
          isOpen: true,
          message:
            data?.message ||
            "Failed to create project. Please check input fields.",
          isError: true,
        });
        return; //  Don’t close form or refresh table
      }

      // Normal success flow
      await queryClient.invalidateQueries({ queryKey: ["projects"] });
      closeSideForm();
      setAlertModal({
        isOpen: true,
        message: data?.message || "Project created successfully",
        isError: false,
      });
    },

    onError: (error: any) => {
      console.error("Create project error:", error);
      setAlertModal({
        isOpen: true,
        message: error?.message || "Failed to create project",
        isError: true,
      });
    },
  });
}

export function useUpdateProject({
  closeSideForm,
  setAlertModal,
}: {
  closeSideForm: () => void;
  setAlertModal: (val: {
    isOpen: boolean;
    message: string;
    isError: boolean;
  }) => void;
}) {
  const queryClient = useQueryClient();

  return useMutation<
    ProjectResponse,
    Error,
    { projectId: number; payload: any }
  >({
    mutationKey: ["updateProject"],
    mutationFn: ({ projectId, payload }) => updateProject(projectId, payload),

    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: ["projects"] });
      closeSideForm();
      setAlertModal({
        isOpen: true,
        message: data.message || "Project updated successfully",
        isError: false,
      });
    },

    onError: (error) => {
      console.error("Update project error:", error);
      setAlertModal({
        isOpen: true,
        message: "Failed to update project",
        isError: true,
      });
    },
  });
}

export function useDeleteProject({
  setAlertModal,
  setDeleteConfirmOpen,
  setSelectedProject,
}: {
  setAlertModal: (alert: {
    isOpen: boolean;
    message: string;
    isError: boolean;
  }) => void;
  setDeleteConfirmOpen: (open: boolean) => void;
  setSelectedProject: (project: any) => void;
}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (projectId: number) => deleteProject(projectId),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      setDeleteConfirmOpen(false);
      setSelectedProject(null);
      setAlertModal({
        isOpen: true,
        message: "Project deleted successfully",
        isError: false,
      });
    },

    onError: (error: any) => {
      console.error("Delete project error:", error);
      setAlertModal({
        isOpen: true,
        message: "Failed to delete project",
        isError: true,
      });
    },
  });
}

export function useViewProject({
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
    mutationFn: (projectId: number) => getProjectById(projectId),

    onMutate: () => {
      setIsSideFormLoading(true);
      setIsProcessing(true);
    },

    onSuccess: (response) => {
      if (response && (response as any).data) {
        openSideForm("view", (response as any).data);
      } else {
        throw new Error("No project data found.");
      }
    },

    onError: (error: any) => {
      console.error("View project error:", error);
      setAlertModal({
        isOpen: true,
        message: "No project found. Please try again later.",
        isError: true,
      });
    },

    onSettled: () => {
      setIsProcessing(false);
      setIsSideFormLoading(false);
    },
  });
}

export function useEditProject({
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
    mutationFn: (projectId: number) => getProjectById(projectId),

    onMutate: () => {
      setIsSideFormLoading(true);
      setIsProcessing(true);
    },

    onSuccess: (response) => {
      if (response && (response as any).data) {
        openSideForm("edit", (response as any).data);
      } else {
        throw new Error("Failed to fetch project details.");
      }
    },

    onError: (error: any) => {
      console.error("Edit project error:", error);
      setAlertModal({
        isOpen: true,
        message: "Unable to load project details. Please try again later.",
        isError: true,
      });
    },

    onSettled: () => {
      setIsProcessing(false);
      setIsSideFormLoading(false);
    },
  });
}
