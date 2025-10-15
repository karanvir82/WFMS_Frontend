import { useQuery } from "@tanstack/react-query";

import type { OpenTask, ApiResponse } from "@/types/assign";
import { getAssign } from "@/lib/api/assign/assignApi";

export function useTasks(enabled = true) {
  return useQuery<OpenTask[], Error>({
    queryKey: ["tasks"],
    queryFn: async () => {
      const data = await getAssign();

      // Validate response
      if (!data?.data?.records || !Array.isArray(data.data.records)) {
        console.error("[useTasks] Invalid API shape:", data);
        return [];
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

      return mappedTasks;
    },
    enabled,
  });
}
