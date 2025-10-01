import { useQuery } from "@tanstack/react-query";
import { getProject } from "@/lib/api/project/projectApi";
import { ProjectResponse } from "@/types/project";
import { RoleResponse } from "@/types/role";
import { getRoles } from "@/lib/api/role/roleApi";

export function useRole(
  page: number = 1,
  pageSize: number = 10,
  isActive: number = 1
) {
  return useQuery<RoleResponse, Error>({
    queryKey: ["roles", page, pageSize, isActive],
    queryFn: () => getRoles(page, pageSize, isActive),
  });
}
