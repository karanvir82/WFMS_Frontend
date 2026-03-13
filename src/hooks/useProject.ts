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
import { toast } from "sonner";

export function useProject(
  options?: {
    page?: number;
    limit?: number;
    is_all?: boolean; // Changed from fetchAll to is_all
    enabled?: boolean;
    search?: string;
  },
  callbacks: {
    onError?: (error: Error) => void;
    onSuccess?: (data: ProjectResponse) => void;
  } = {}
) {
  const { page, limit, is_all = false, enabled = true,search } = options || {};

  return useQuery<ProjectResponse, Error>({
    queryKey: ["projects", page, limit, is_all, search], // Changed to include search
    queryFn: async () => {
      try {
        return await getProject({ page, limit, is_all, search }); // Changed to include search
      } catch (error: any) {
        console.error("Error fetching projects:", error.message || error);
        throw error;
      }
    },
    enabled,
    meta: callbacks,
    retry: false,
        refetchOnWindowFocus: false,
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
    retry: false,
        refetchOnWindowFocus: false,
  });
}

export function useCreateProject(
  closeSideForm: () => void,
  resetSorting?: () => void
) {
  const queryClient = useQueryClient();

  return useMutation<ProjectResponse, Error, any>({
    mutationKey: ["createProject"],
    mutationFn: createProject,

    onSuccess: async (data) => {
      //  Handle logical backend error even if HTTP status = 200
      if (data?.code === 400 || data?.success === false) {
        toast.error(
          data?.message || "Failed to create project. Please check the input."
        );
        return; //  Don’t close form or refresh table
      }

      // Normal success flow
      await queryClient.invalidateQueries({ queryKey: ["projects"] });
      closeSideForm();
      // Call reset callback if provided
      if (resetSorting) {
        resetSorting();
      }
      toast.success(data?.message || "Project created successfully");
    },

    onError: (error: any) => {
      console.error("Create project error:", error);

      toast.error(
        error?.message || "Failed to create project. Please try again."
      );
    },
    retry: false,
  });
}

export function useUpdateProject({
  closeSideForm,
}: {
  closeSideForm: () => void;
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
      // Check for no changes detected based on your API response
      if (
        data?.code === 400 &&
        data?.message?.includes("No changes detected")
      ) {
        toast.info(data.message || "No changes detected");
      } else if (data?.success) {
        toast.success(data?.message || "Project updated successfully");
        await queryClient.invalidateQueries({ queryKey: ["projects"] });
        closeSideForm();
      } else {
        toast.error(data?.message || "Failed to update Project.");
      }
    },

    onError: (error) => {
      console.error("Update project error:", error);

      toast.error(
        error?.message || "Failed to update project. Please try again."
      );
    },
    retry: false,
  });
}

export function useDeleteProject({
  setDeleteConfirmOpen,
  setSelectedProject,
}: {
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

      toast.success("Project deleted successfully");
    },

    onError: (error: any) => {
      console.error("Delete project error:", error);

      toast.error(
        error?.message || "Failed to delete project. Please try again."
      );
    },
    retry: false,
  });
}

export function useViewProject({
  setIsSideFormLoading,
  setIsProcessing,
  openSideForm,
}: {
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

      toast.error(
        error?.message || "Failed to load project details. Please try again."
      );
    },

    onSettled: () => {
      setIsProcessing(false);
      setIsSideFormLoading(false);
    },
    retry: false,
  });
}

export function useEditProject({
  setIsSideFormLoading,
  setIsProcessing,
  openSideForm,
}: {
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

      toast.error(
        error?.message || "Failed to load project details. Please try again."
      );
    },

    onSettled: () => {
      setIsProcessing(false);
      setIsSideFormLoading(false);
    },
    retry: false,
  });
}
