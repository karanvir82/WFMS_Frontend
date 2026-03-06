// hooks/useTasks.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  cancelWork,
  getAssign,
  getEmployees,
  reassignWork,
} from "@/lib/api/assign/assignApi";
import { CancelRequest, ReassignParams } from "@/types/assign";
import { formatTime } from "@/utils/helper";
import { toast } from "sonner";

// Helper to format date dd-mm-yyyy
const formatDate = (dateString: string) => {
  if (!dateString) return "-";
  try {
    const date = new Date(dateString);
    return date
      .toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })
      .replace(/\//g, "-");
  } catch (e) {
    return "-";
  }
};

export function useTasks(
  options?: {
    page?: number;
    page_size?: number;
    fetchAll?: boolean;
    enabled?: boolean;
    from_date?: string | null;
    to_date?: string | null;
    date_filter?:string;
    employee_id?:string|null;
    project_id?:string|null;
    site_id?:string|null;
    type_id?:string|null; po_id?:string|null;
    start_date?:string|null;
    visit_no?:string|null;
    status?:string|null;
  },
  callbacks: {
    onError?: (error: Error) => void;
    onSuccess?: (data: any) => void;
  } = {}
) {
  const {
    page = 1,
    page_size = 10,
    fetchAll = false,
    enabled = true,
    from_date,
    to_date,
    date_filter,employee_id, project_id,type_id,site_id,po_id,start_date,visit_no,status

  } = options || {};

  return useQuery({
    queryKey: ["tasks", page, page_size, fetchAll, from_date, to_date,date_filter,employee_id, project_id,type_id,site_id,po_id,start_date,visit_no,status],
    queryFn: async () => {
      const response = await getAssign({
        page,
        page_size,
        fetchAll,
        from_date,
        to_date,
        date_filter,
        employee_id, project_id,type_id,site_id,po_id,start_date,visit_no,status
      });

      const data = response?.data;

      const taskSummary = {
        total: data?.total_tasks || 0,
        pending: data?.open || 0,
        inProgress: data?.in_progress || 0,
        completed: data?.completed || 0,
      };

      if (!data?.records || !Array.isArray(data.records)) {
        return {
          records: [],
          totalCount: 0,
          currentPage: page,
          totalPages: 0,
          pageSize: page_size,
          taskSummary,
        };
      }

      const mappedTasks = data.records.map((task: any) => {
        const rawTypes = Array.isArray(task.type) ? task.type : [];

        let typeDisplay = "N/A";
        if (rawTypes.length > 0) {
          const firstType = rawTypes[0].name;
          typeDisplay =
            rawTypes.length > 1
              ? `${firstType} (+${rawTypes.length - 1})`
              : firstType;
        }

        const allSubTypes = rawTypes.map((t: any, index: number) => ({
          id: t.id, // This is the work_id
          name: t.name,
          status: t.status?.label || "PENDING",
          employeeId: task.employee?.id,

          // MAPPING FOR REASSIGN API
          siteIdDisplay: task.site?.site_id, // Visual ID (e.g., SITE-001)
          siteDbId: task.site?.work_site_id, // Database ID for API (e.g., 45)
          poNumber: task.po?.po_number,
          project: task.project?.name,
          assignedTo: task.employee?.name,
          assignedToId: task.employee?.id,
        }));

        return {
          id: task.id,
          startDate: formatDate(task.created_at),
          employee: task.employee?.name || "-",
          signIn: formatTime(task.employee?.check_in),
          signOut: formatTime(task.employee?.check_out),
          siteId: task.site?.site_id || "-",
          visitNo: task.visit_no || "-",
          poNumber: task.po?.po_number || "-",
          project: task.project?.name || "-",
          mainTypeStatus: task.status?.label || "OPEN",
          typeDisplay: typeDisplay,
          allSubTypes: allSubTypes,
        };
      });

      return {
        records: mappedTasks,
        totalCount: data.total_count || 0,
        currentPage: data.page || page,
        totalPages: data?.total_pages,
        pageSize: data.page_size || page_size,
        taskSummary,
      };
    },
    enabled,
    meta: callbacks,
    retry: false,
        refetchOnWindowFocus: false,
  });
}

// 2. Hook to fetch Employees
export function useEmployees() {
  return useQuery({
    queryKey: ["employees"],
    queryFn: getEmployees,
    staleTime: 1000 * 60 * 5, // Cache for 5 mins
  });
}

// 3. Hook for Reassign Mutation
export function useReassignTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (params: ReassignParams) => reassignWork(params),
    onSuccess: () => {
      // Refresh tasks list after successful reassignment
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
    retry: false, 
    
  });
}

export function useCancelTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (params: CancelRequest) => cancelWork(params),
    onSuccess: (data: any) => {
      // Refresh tasks list after successful cancellation
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["work"] });
      
      // Show success message
     
    },
    onError: (error: any) => {
      // Show error message
      const errorMessage = error.response?.data?.message || error.message || "Failed to cancel task";
      toast.error(errorMessage);
    },
    retry: false,
  });
}

