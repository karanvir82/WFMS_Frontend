import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getClient,
  getClientById,
  createClient,
  updateClient,
  deleteClient,
} from "@/lib/api/client/clientApi";
import { ClientResponse } from "@/types/client";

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
  setAlertModal: (val: any) => void
) {
  const queryClient = useQueryClient();

  return useMutation<ClientResponse, Error, any>({
    mutationKey: ["createClient"],
    mutationFn: createClient,

    onSuccess: async (data) => {
      //  Handle logical error from backend even when HTTP status = 200
      if (data?.code === 400 || data?.success === false) {
        setAlertModal({
          isOpen: true,
          message:
            data?.message ||
            "Failed to create client. Please check input fields.",
          isError: true,
        });
        return; //  Don’t close form or refresh table
      }

      //  Normal success flow
      await queryClient.invalidateQueries({ queryKey: ["clients"] });
      closeSideForm();
      setAlertModal({
        isOpen: true,
        message: data?.message || "Client created successfully",
        isError: false,
      });
    },

    onError: (error: any) => {
      console.error("Create client error:", error);
      setAlertModal({
        isOpen: true,
        message: error?.message || "Failed to create client",
        isError: true,
      });
    },
  });
}

export function useDeleteClient({
  setAlertModal,
  setDeleteConfirmOpen,
  setSelectedClient,
}: {
  setAlertModal: (alert: {
    isOpen: boolean;
    message: string;
    isError: boolean;
  }) => void;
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
      setAlertModal({
        isOpen: true,
        message: "Client deleted successfully",
        isError: false,
      });
    },

    onError: (error: any) => {
      console.error("Delete client error:", error);
      setAlertModal({
        isOpen: true,
        message: "Failed to delete client",
        isError: true,
      });
    },
  });
}

interface UseUpdateClientProps {
  closeSideForm: () => void;
  setAlertModal: (val: {
    isOpen: boolean;
    message: string;
    isError: boolean;
  }) => void;
}

export function useUpdateClient({
  closeSideForm,
  setAlertModal,
}: UseUpdateClientProps) {
  const queryClient = useQueryClient();

  return useMutation<ClientResponse, Error, { clientId: number; payload: any }>(
    {
      mutationKey: ["updateClient"],
      mutationFn: ({ clientId, payload }) => updateClient(clientId, payload),

      onSuccess: async (data) => {
        await queryClient.invalidateQueries({ queryKey: ["clients"] });
        closeSideForm();
        setAlertModal({
          isOpen: true,
          message: data.message || "Client updated successfully",
          isError: false,
        });
      },

      onError: (error) => {
        console.error("Update client error:", error);
        setAlertModal({
          isOpen: true,
          message: "Failed to update client",
          isError: true,
        });
      },
    }
  );
}

export function useViewClient({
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
      setAlertModal({
        isOpen: true,
        message: "No Client found. Please try again later.",
        isError: true,
      });
    },

    onSettled: () => {
      setIsProcessing(false);
      setIsSideFormLoading(false);
    },
  });
}

export function useEditClient({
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
      setAlertModal({
        isOpen: true,
        message: "Unable to load Client details. Please try again later.",
        isError: true,
      });
    },

    onSettled: () => {
      setIsProcessing(false);
      setIsSideFormLoading(false);
    },
  });
}
