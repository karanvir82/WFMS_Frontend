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
import { toast } from "sonner";

export function useSite(
  options?: {
    page?: number;
    limit?: number;
    is_all?: boolean; // Changed from fetchAll to is_all
    enabled?: boolean;
    search?: string;
  },
  callbacks: {
    onError?: (error: Error) => void;
    onSuccess?: (data: SiteResponse) => void;
  } = {}
) {
  const { page, limit, is_all = false, enabled = true ,search} = options || {};

  return useQuery<SiteResponse, Error>({
    queryKey: ["sites", page, limit, is_all, search],
    queryFn: async () => {
      try {
        return await getSite({ page, limit, is_all, search });
      } catch (error: any) {
        console.error("Error fetching sites:", error.message || error);
        throw error;
      }
    },
    enabled,
    meta: callbacks,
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
    retry: false,
        refetchOnWindowFocus: false,
  });
}

export function useCreateSite(
  closeSideForm: () => void,
  resetSorting?: () => void
) {
  const queryClient = useQueryClient();

  return useMutation<SiteResponse, Error, any>({
    mutationKey: ["createSite"],
    mutationFn: createSite,

    onSuccess: async (data) => {
      // Handle logical error from backend even if response is "successful"
      if (data?.code === 400 || data?.success === false) {
        toast.error(
          data?.message || "Failed to create site. Please check the input."
        );
        return;
      }

      // Normal success flow
      await queryClient.invalidateQueries({ queryKey: ["sites"] });
      closeSideForm();
      // Call reset callback if provided
      if (resetSorting) {
        resetSorting();
      }

      toast.success(data?.message || "Site created successfully");
    },

    onError: (error: any) => {
      console.error("Create site error:", error);

      toast.error(error?.message || "Failed to create site. Please try again.");
    },
    retry: false,

  });
}

export function useDeleteSite({
  setDeleteConfirmOpen,
  setSelectedSite,
}: {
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

      toast.success("Site deleted successfully");
    },

    onError: (error: any) => {
      console.error("Delete site error:", error);

      toast.error(error?.message || "Failed to delete site. Please try again.");
    },
    retry: false,
  });
}

interface UseUpdateSiteProps {
  closeSideForm: () => void;
}

export function useUpdateSite({ closeSideForm }: UseUpdateSiteProps) {
  const queryClient = useQueryClient();

  return useMutation<SiteResponse, Error, { siteId: number; payload: any }>({
    mutationKey: ["updateSite"],
    mutationFn: ({ siteId, payload }) => updateSite(siteId, payload),

    onSuccess: async (data) => {
      // Check for no changes detected based on your API response
      if (
        data?.code === 400 &&
        data?.message?.includes("No changes detected")
      ) {
        toast.info(data.message || "No changes detected");
      } else if (data?.success) {
        toast.success(data?.message || "Site updated successfully");
        await queryClient.invalidateQueries({ queryKey: ["sites"] });

        closeSideForm();
      } else {
        toast.error(data?.message || "Failed to update Site.");
      }
    },

    onError: (error) => {
      console.error("Update site error:", error);

      toast.error(error?.message || "Failed to update site. Please try again.");
    },
    retry: false,
  });
}

export function useViewSite({
  setIsSideFormLoading,
  setIsProcessing,
  openSideForm,
}: {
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

      toast.error(
        error?.message || "Failed to load site details. Please try again."
      );
    },

    onSettled: () => {
      setIsProcessing(false);
      setIsSideFormLoading(false);
    },
    retry: false,
   
  });
}

export function useEditSite({
  setIsSideFormLoading,
  setIsProcessing,
  openSideForm,
}: {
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

      toast.error(
        error?.message || "Failed to load site details. Please try again."
      );
    },

    onSettled: () => {
      setIsProcessing(false);
      setIsSideFormLoading(false);
    },
    retry: false,
  });
}
