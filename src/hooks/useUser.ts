// In your React Query hook file
import { useQuery } from "@tanstack/react-query";
import {
  getEmployeesByCircle,
  getUsers,
  updateUserRole,
} from "@/lib/api/user/userApi";
import { UserResponse } from "@/types/user";

export function useUser(
  page: number = 1,
  pageSize: number = 10,
  isActive: number = 1
) {
  return useQuery<UserResponse, Error>({
    queryKey: ["users", page, pageSize, isActive],
    queryFn: () => getUsers(page, pageSize, isActive),
  });
}

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteUser } from "@/lib/api/user/userApi";

export function useDeleteUser({
  onSuccess,
  onError,
}: {
  onSuccess?: () => void;
  onError?: (error: unknown) => void;
} = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (employeeId: number) => deleteUser(employeeId),

    onSuccess: async () => {
      // Refetch all user lists
      await queryClient.invalidateQueries({ queryKey: ["users"] });
      onSuccess?.();
    },

    onError: (error) => {
      console.error("Error deleting user:", error);
      onError?.(error);
    },
  });
}

export function useUpdateUserRole({
  onSuccess,
  onError,
}: {
  onSuccess?: (message?: string) => void;
  onError?: (error: unknown) => void;
} = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      employeeId,
      roleId,
    }: {
      employeeId: number;
      roleId: number;
    }) => updateUserRole(employeeId, roleId),

    onSuccess: async (result) => {
      if (result?.success) {
        // Refresh user list
        await queryClient.invalidateQueries({ queryKey: ["users"] });

        // Optional UI callback
        onSuccess?.(result.message || "Role updated successfully.");
      } else {
        throw new Error(result?.message || "Failed to update role");
      }
    },

    onError: (error) => {
      console.error("Error updating role:", error);
      onError?.(error);
    },
  });
}
export function useEmployeesByCircle(
  circleCode?: string,
  enabled: boolean = true
) {
  return useQuery({
    queryKey: ["employees-by-circle", circleCode],
    queryFn: async () => {
      if (!circleCode) throw new Error("Circle code is required");

      console.log("🔍 Fetching employees for circle:", circleCode); // Debug log

      const response = await getEmployeesByCircle(circleCode);
      console.log("📥 Raw API response:", response); // Debug log

      // The API returns data directly in response.data array
      // Handle both possible response structures
      const employeesArray = Array.isArray(response.data)
        ? response.data
        : Array.isArray(response.data?.employees)
          ? response.data.employees
          : [];

      console.log("👥 Processed employees:", employeesArray); // Debug log

      // Return normalized response
      return {
        code: response.code ?? 200,
        message: response.message ?? "Employees fetched successfully.",
        success: response.success ?? true,
        data: {
          employees: employeesArray,
          total_records: employeesArray.length,
          total_pages: 1,
        },
      };
    },
    enabled: enabled && !!circleCode,
    retry: 1,
  });
}
