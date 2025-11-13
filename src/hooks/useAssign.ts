// hooks/useTasks.ts
import { useQuery } from "@tanstack/react-query";
import type {
  OpenTask,
  ApiResponse,
  PaginatedTasksResponse,
} from "@/types/assign";
import { getAssign } from "@/lib/api/assign/assignApi";

export function useTasks(
  options?: {
    page?: number;
    page_size?: number;
    fetchAll?: boolean;
    enabled?: boolean;
  },
  callbacks: {
    onError?: (error: Error) => void;
    onSuccess?: (data: PaginatedTasksResponse) => void;
  } = {}
) {
  const {
    page = 1,
    page_size = 10,
    fetchAll = false,
    enabled = true,
  } = options || {};

  return useQuery<PaginatedTasksResponse, Error>({
    queryKey: ["tasks", page, page_size, fetchAll],
    queryFn: async () => {
      const data = await getAssign({
        page,
        page_size,
        fetchAll,
      });

      // Validate response
      if (!data?.data?.records || !Array.isArray(data.data.records)) {
        console.error("[useTasks] Invalid API shape:", data);
        return {
          records: [],
          totalCount: 0,
          currentPage: page,
          totalPages: 0,
          pageSize: page_size,
        };
      }

      // Map API data to OpenTask format
      const mappedTasks: OpenTask[] = data.data.records.map((task) => ({
        id: task.id.toString(),
        employee: task.employee?.name || "N/A",
        startDate: task.created_at
          ? new Date(task.created_at)
              .toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
              })
              .split("/")
              .join("-")
          : "N/A",
        project: task.project?.name || "N/A",
        siteId: task.site?.id?.toString() || "N/A",
        type:
          task.type?.[0]?.name && task.type?.[0]?.activity?.[0]?.name
            ? `${task.type[0].name} (${task.type[0].activity[0].name})`
            : task.type?.[0]?.name
              ? task.type[0].name
              : task.type?.[0]?.activity?.[0]?.name
                ? task.type[0].activity[0].name
                : "N/A",
        status: task.status,
      }));

      // Return paginated response structure
      return {
        records: mappedTasks,
        totalCount: data.data.total_records || data.data.total_count || 0,
        currentPage: data.data.page || page,
        totalPages:
          data.data.total_pages ||
          Math.ceil((data.data.total_records || 0) / page_size),
        pageSize: data.data.page_size || page_size,
      };
    },
    enabled,
    meta: callbacks,
  });
}
