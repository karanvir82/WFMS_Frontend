//  hooks/useSite.ts
import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { SiteResponse } from "@/types/site";
import {
  deleteSite,
  getSite,
  getSiteById,
  getSitesByProject,
  updateSite,
} from "@/lib/api/Site/siteApi";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createSite } from "@/lib/api/Site/siteApi";

export function useSite(
  enabled: boolean,
  page: number = 0,
  limit: number = 10
) {
  return useQuery<SiteResponse, Error>({
    queryKey: ["sites", page, limit],
    queryFn: async () => {
      try {
        return await getSite(page, limit);
      } catch (error: any) {
        console.error(" Error fetching sites:", error.message || error);
        throw error;
      }
    },
    enabled,
  });
}

export function useSitesByProject(projectId?: number, enabled: boolean = true) {
  return useQuery<SiteResponse, Error>({
    queryKey: ["sites", projectId],
    queryFn: async () => {
      if (!projectId) throw new Error("Project ID is required");

      const res = await getSitesByProject(projectId);

      // Normalize response to always have SiteData shape
      const normalized: SiteResponse = {
        code: res.code ?? 200,
        message: res.message ?? "Sites fetched successfully.",
        success: res.success ?? true,
        data: Array.isArray(res.data)
          ? {
              page: 1,
              page_size: res.data.length,
              total_count: res.data.length,
              total_records: res.data.length,
              total_pages: 1,
              sites: res.data, // array of Site
            }
          : res.data,
      };

      return normalized;
    },
    enabled: enabled && !!projectId,
  });
}

export function useCreateSite(
  closeSideForm: () => void,
  setAlertModal: (val: any) => void
) {
  const queryClient = useQueryClient();

  return useMutation<SiteResponse, Error, any>({
    mutationKey: ["createSite"],
    mutationFn: createSite,

    onSuccess: async (data) => {
      // Handle logical error from backend even if response is "successful"
      if (data?.code === 400 || data?.success === false) {
        setAlertModal({
          isOpen: true,
          message:
            data?.message || "Failed to create site. Please check the input.",
          isError: true,
        });
        return;
      }

      // Normal success flow
      await queryClient.invalidateQueries({ queryKey: ["sites"] });
      closeSideForm();
      setAlertModal({
        isOpen: true,
        message: data?.message || "Site created successfully",
        isError: false,
      });
    },

    onError: (error: any) => {
      console.error("Create site error:", error);
      setAlertModal({
        isOpen: true,
        message: error?.message || "Failed to create site",
        isError: true,
      });
    },
  });
}

export function useDeleteSite({
  setAlertModal,
  setDeleteConfirmOpen,
  setSelectedSite,
}: {
  setAlertModal: (alert: {
    isOpen: boolean;
    message: string;
    isError: boolean;
  }) => void;
  setDeleteConfirmOpen: (open: boolean) => void;
  setSelectedSite: (site: any) => void;
}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (siteId: number) => deleteSite(siteId),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sites"] });

      setDeleteConfirmOpen(false);
      setSelectedSite(null);
      setAlertModal({
        isOpen: true,
        message: "Site deleted successfully",
        isError: false,
      });
    },

    onError: (error: any) => {
      console.error("Delete site error:", error);
      setAlertModal({
        isOpen: true,
        message: "Failed to delete site",
        isError: true,
      });
    },
  });
}

interface UseUpdateSiteProps {
  closeSideForm: () => void;
  setAlertModal: (val: {
    isOpen: boolean;
    message: string;
    isError: boolean;
  }) => void;
}

export function useUpdateSite({
  closeSideForm,
  setAlertModal,
}: UseUpdateSiteProps) {
  const queryClient = useQueryClient();

  return useMutation<SiteResponse, Error, { siteId: number; payload: any }>({
    mutationKey: ["updateSite"],
    mutationFn: ({ siteId, payload }) => updateSite(siteId, payload),

    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: ["sites"] });

      closeSideForm();
      setAlertModal({
        isOpen: true,
        message: data.message || "Site updated successfully",
        isError: false,
      });
    },

    onError: (error) => {
      console.error("Update site error:", error);
      setAlertModal({
        isOpen: true,
        message: "Failed to update site",
        isError: true,
      });
    },
  });
}

export function useViewSite({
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
    mutationFn: (siteId: number) => getSiteById(siteId),

    onMutate: () => {
      setIsSideFormLoading(true);
      setIsProcessing(true);
    },

    onSuccess: (response) => {
      if (response && (response as any).data) {
        openSideForm("view", (response as any).data);
      } else {
        throw new Error("No site data found.");
      }
    },

    onError: (error: any) => {
      console.error("View site error:", error);
      setAlertModal({
        isOpen: true,
        message:
          "No Site found. Please check your connection or try again later.",
        isError: true,
      });
    },

    onSettled: () => {
      setIsProcessing(false);
      setIsSideFormLoading(false);
    },
  });
}

export function useEditSite({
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
    mutationFn: (siteId: number) => getSiteById(siteId),

    onMutate: () => {
      setIsSideFormLoading(true);
      setIsProcessing(true);
    },

    onSuccess: (response) => {
      if (response && (response as any).data) {
        openSideForm("edit", (response as any).data);
      } else {
        throw new Error("Failed to fetch site");
      }
    },

    onError: (error: any) => {
      console.error("Edit site error:", error);
      setAlertModal({
        isOpen: true,
        message: "Unable to load Site details. Please try again later.",
        isError: true,
      });
    },

    onSettled: () => {
      setIsProcessing(false);
      setIsSideFormLoading(false);
    },
  });
}
