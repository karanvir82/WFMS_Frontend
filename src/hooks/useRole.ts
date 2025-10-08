// hooks/useRole.ts
import { useQuery } from "@tanstack/react-query";
import { RoleResponse } from "@/types/role";
import { getRoles } from "@/lib/api/role/roleApi";

export function useRole(
  page: number = 1,
  pageSize: number = 10,
  isActive: number = 1,
  {
    onError,
    onSuccess,
  }: {
    onError?: (error: Error) => void;
    onSuccess?: (data: RoleResponse) => void;
  } = {}
) {
  return useQuery<RoleResponse, Error>({
    queryKey: ["roles", page, pageSize, isActive],
    queryFn: () => getRoles(page, pageSize, isActive),
    meta: {
      onError,
      onSuccess,
    },
  });
}
