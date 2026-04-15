// In your React Query hook file
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getEmployeesByCircle,
  getUsers,
  updateUserRole,
  getWorkRecords,
  getTeam,
  getReportedTo,
  postEmployeeManual,
  fetchEmployeeDetails,
  updateEmployeeManual,
  getEmployeeById,
} from "@/lib/api/user/userApi";
import {
  EmployeeManualRequest,
  EmployeeManualResponse,
  EmployeeResponse,
  ReportedToResponse,
  TeamResponse,
  UserResponse,
} from "@/types/user";
export function useUser(options?: {
  page?: number;
  pageSize?: number;
  isActive?: number;
  is_all?: boolean;
  enabled?: boolean;
  search?: string;
  is_export?: boolean;
  from_date?: string;
  to_date?: string;
}) {
  const {
    page,
    pageSize,
    isActive,
    is_all,
    enabled = true,
    search,
    is_export,
    from_date,
    to_date,
  } = options || {};

  return useQuery<UserResponse, Error>({
    queryKey: [
      "users",
      page,
      pageSize,
      isActive,
      is_all,
      search,
      is_export,
      from_date,
      to_date,
    ],
    queryFn: async () => {
      const res = await getUsers({
        page,
        limit: pageSize,
        isActive,
        is_all,
        search,
        is_export,
        from_date,
        to_date,
      });
      if (res && res.success === false) {
        // Dynamically import toast to avoid circular dependency if needed
        try {
          const { toast } = await import("sonner");
          toast.error(res.message || "Failed to fetch users");
        } catch (e) {
          // fallback: do nothing
        }
      }
      return res;
    },
    enabled,
    retry: false,
    refetchOnWindowFocus: false,
  });
}

// Bulk upload users hook
// ...existing code...
import { bulkUploadUsers } from "@/lib/api/user/userApi";

export function useBulkUpload({
  onSuccess,
  onError,
}: {
  onSuccess?: (result?: any) => void;
  onError?: (error: unknown) => void;
} = {}) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ file, roleId }: { file: File; roleId?: string }) => {
      return await bulkUploadUsers(file, roleId);
    },
    onSuccess: async (result) => {
      await queryClient.invalidateQueries({ queryKey: ["users"] });
      onSuccess?.(result);
    },
    onError: (error) => {
      onError?.(error);
    },
    retry: false,
  });
}

// ...existing code...
import { deleteUser } from "@/lib/api/user/userApi";
import { toast } from "sonner";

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
      toast.success("User deleted successfully.");
      await queryClient.invalidateQueries({ queryKey: ["users"] });
      onSuccess?.();
    },
    onError: (error) => {
      onError?.(error);
    },
    retry: false,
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
        toast.success(result.message || "Role updated successfully.");
        await queryClient.invalidateQueries({ queryKey: ["users"] });
      } else {
        toast.error(result?.message || "Failed to update role.");
      }
    },

    onError: (error) => {
      console.error("Error updating role:", error);
      toast.error(
        (error as Error)?.message || "Failed to update role. Please try again.",
      );
    },
    retry: false,
  });
}
export function useEmployeesByCircle(
  circleCode?: string,
  enabled: boolean = true,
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
    retry: false,
    refetchOnWindowFocus: false,
  });
}

export function useWorkRecords(
  employeeId: number,
  today: string,
  enabled: boolean = true,
) {
  return useQuery({
    queryKey: ["work-records", employeeId, today],
    queryFn: async () => {
      if (!employeeId || !today)
        throw new Error("Employee ID and date are required");
      const data = await getWorkRecords(employeeId, today);
      return data;
    },
    enabled: enabled && !!employeeId && !!today,
    retry: false,
    refetchOnWindowFocus: false,
  });
}

export function useTeam(
  enabled: boolean = true,
  callbacks: {
    onError?: (error: Error) => void;
    onSuccess?: (data: TeamResponse) => void;
  } = {},
) {
  return useQuery<TeamResponse, Error>({
    queryKey: ["team"],
    queryFn: async () => {
      try {
        return await getTeam();
      } catch (error: any) {
        console.error("Error fetching team:", error.message || error);
        throw error;
      }
    },
    enabled,
    meta: callbacks,
    retry: false,
    refetchOnWindowFocus: false,
  });
}

export function useReportedTo(
  enabled: boolean = true,
  search?: string,
  callbacks: {
    onError?: (error: Error) => void;
    onSuccess?: (data: ReportedToResponse) => void;
  } = {},
) {
  return useQuery<ReportedToResponse, Error>({
    queryKey: ["reported-to", search],
    queryFn: async () => {
      try {
        return await getReportedTo(search);
      } catch (error: any) {
        console.error("Error fetching team:", error.message || error);
        throw error;
      }
    },
    enabled,
    meta: callbacks,
    retry: false,
    refetchOnWindowFocus: false,
  });
}

// src/hooks/useEmployeeManual.ts

export function useEmployeeManual(callbacks?: {
  onSuccess?: (data: EmployeeManualResponse) => void;
  onError?: (error: Error) => void;
}) {
  return useMutation<EmployeeManualResponse, Error, EmployeeManualRequest>({
    mutationFn: postEmployeeManual,
    onSuccess: callbacks?.onSuccess,
    onError: callbacks?.onError,
    retry: false,
  });
}

export function useUpdateEmployeeManual(callbacks?: {
  onSuccess?: (data: EmployeeManualResponse) => void;
  onError?: (error: Error) => void;
}) {
  const queryClient = useQueryClient();

  return useMutation<
    EmployeeManualResponse,
    Error,
    { employeeId: number; body: any }
  >({
    mutationFn: ({ employeeId, body }) =>
      updateEmployeeManual(employeeId, body),
    onSuccess: (data, variables, context) => {
      // Invalidate the users query to refetch updated data
      queryClient.invalidateQueries({
        queryKey: ["users"],
      });

      // Also invalidate the specific employee query if needed
      queryClient.invalidateQueries({
        queryKey: ["employee", variables.employeeId],
      });

      // Show success message

      // Call the callback if provided
      callbacks?.onSuccess?.(data);
    },
    onError: (error) => {
      callbacks?.onError?.(error);
    },
    retry: false,
  });
}

export function useEmployeeDetails(enabled: boolean) {
  return useQuery<EmployeeResponse, Error>({
    queryKey: ["employeeDetails"],
    queryFn: async () => {
      const res = await fetchEmployeeDetails();
      if (res && res.success === false) {
        try {
          const { toast } = await import("sonner");
          toast.error(res.message || "Failed to fetch employee details");
        } catch (e) {
          // fallback: do nothing
        }
      }
      return res;
    },
    enabled,
    retry: false,
  });
}

export function useEmployeeById(employeeId: number, enabled: boolean = true) {
  return useQuery({
    queryKey: ["employee", employeeId],
    queryFn: () => getEmployeeById(employeeId),
    enabled: enabled && !!employeeId,
    retry: false,
    refetchOnWindowFocus: false,
  });
}
