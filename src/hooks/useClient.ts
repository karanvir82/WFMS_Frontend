import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getClient,
  getClientById,
  createClient,
  updateClient,
  deleteClient,
} from "@/lib/api/client/clientApi";
import { ClientResponse } from "@/types/client";
import { toast } from "sonner";

export function useClient(
  enabled = true,
  page: number = 0,
  limit: number = 10
) {
  return useQuery<ClientResponse, Error>({
    queryKey: ["clients", page, limit],
    queryFn: async () => {
      try {
        return await getClient(page, limit);
      } catch (error: any) {
        console.error("Error fetching clients:", error.message || error);
        throw error;
      }
    },
    enabled,
  });
}

export function useCreateClient(
  closeSideForm: () => void,
  resetSorting?: () => void
) {
  const queryClient = useQueryClient();

  return useMutation<ClientResponse, Error, any>({
    mutationKey: ["createClient"],
    mutationFn: createClient,

    onSuccess: async (data) => {
      //  Handle logical error from backend even when HTTP status = 200
      if (data?.code === 400 || data?.success === false) {
        toast.error(
          data?.message || "Failed to create client. Please check input fields."
        );
        return; //  Don’t close form or refresh table
      }

      //  Normal success flow
      await queryClient.invalidateQueries({ queryKey: ["clients"] });
      closeSideForm();
      // Call reset callback if provided
      if (resetSorting) {
        resetSorting();
      }

      toast.success(data?.message || "Client created successfully");
    },

    onError: (error: any) => {
      console.error("Create client error:", error);

      toast.error("Failed to create client. Please try again.");
    },
  });
}

export function useDeleteClient({
  setDeleteConfirmOpen,
  setSelectedClient,
}: {
  setDeleteConfirmOpen: (open: boolean) => void;
  setSelectedClient: (client: any) => void;
}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (clientId: number) => deleteClient(clientId),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["clients"] });
      setDeleteConfirmOpen(false);
      setSelectedClient(null);

      toast.success("Client deleted successfully");
    },

    onError: (error: any) => {
      console.error("Delete client error:", error);

      toast.error("Failed to delete client. Please try again.");
    },
  });
}

interface UseUpdateClientProps {
  closeSideForm: () => void;
}

export function useUpdateClient({ closeSideForm }: UseUpdateClientProps) {
  const queryClient = useQueryClient();

  return useMutation<ClientResponse, Error, { clientId: number; payload: any }>(
    {
      mutationKey: ["updateClient"],
      mutationFn: ({ clientId, payload }) => updateClient(clientId, payload),

      onSuccess: async (data) => {
        await queryClient.invalidateQueries({ queryKey: ["clients"] });
        closeSideForm();

        if (
          data?.code === 400 &&
          data?.message?.includes("No changes detected")
        ) {
          toast.info(data.message || "No changes detected");
        } else if (data?.success) {
          toast.success(data?.message || "Client updated successfully");
        } else {
          toast.error(data?.message || "Failed to update Client.");
        }
      },

      onError: (error) => {
        console.error("Update client error:", error);

        toast.error("Failed to update client. Please try again.");
      },
    }
  );
}

export function useViewClient({
  setIsSideFormLoading,
  setIsProcessing,
  openSideForm,
}: {
  setIsSideFormLoading: (val: boolean) => void;
  setIsProcessing: (val: boolean) => void;
  openSideForm: (mode: "view" | "edit", data: any) => void;
}) {
  return useMutation({
    mutationFn: (clientId: number) => getClientById(clientId),

    onMutate: () => {
      setIsSideFormLoading(true);
      setIsProcessing(true);
    },

    onSuccess: (response) => {
      if (response && (response as any).data) {
        openSideForm("view", (response as any).data);
      } else {
        throw new Error("No client data found.");
      }
    },

    onError: (error: any) => {
      console.error("View client error:", error);

      toast.error("Unable to load Client details. Please try again later.");
    },

    onSettled: () => {
      setIsProcessing(false);
      setIsSideFormLoading(false);
    },
  });
}

export function useEditClient({
  setIsSideFormLoading,
  setIsProcessing,
  openSideForm,
}: {
  setIsSideFormLoading: (val: boolean) => void;
  setIsProcessing: (val: boolean) => void;
  openSideForm: (mode: "view" | "edit", data: any) => void;
}) {
  return useMutation({
    mutationFn: (clientId: number) => getClientById(clientId),

    onMutate: () => {
      setIsSideFormLoading(true);
      setIsProcessing(true);
    },

    onSuccess: (response) => {
      if (response && (response as any).data) {
        openSideForm("edit", (response as any).data);
      } else {
        throw new Error("Failed to fetch client details.");
      }
    },

    onError: (error: any) => {
      console.error("Edit client error:", error);

      toast.error(
        error?.message || "Failed to load client details. Please try again."
      );
    },

    onSettled: () => {
      setIsProcessing(false);
      setIsSideFormLoading(false);
    },
  });
}
