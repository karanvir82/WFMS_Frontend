// hooks/useRole.ts
import { useQuery } from "@tanstack/react-query";
import { RoleResponse, Role } from "@/types/role";
import {
  getRolePermissions,
  getRoles,
  GroupedPermissions,
} from "@/lib/api/role/roleApi";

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
export function useRolePermissions(
  roleId?: number,
  onSuccess?: (permissions: GroupedPermissions) => void,
  onError?: (error: Error) => void
) {
  return useQuery<GroupedPermissions, Error>({
    queryKey: ["role-permissions", roleId],
    queryFn: () => getRolePermissions(roleId!),
    enabled: !!roleId,
    meta: {
      onSuccess,
      onError,
    },
  });
}

// import { useMutation, useQueryClient } from "@tanstack/react-query";
// import { deleteRole } from "@/lib/api/role/roleApi";
// import type { DeleteRoleResponse } from "@/types/role";

// export function useDeleteRole() {
//   const queryClient = useQueryClient();

//   return useMutation<DeleteRoleResponse, Error, number[]>({
//     // mutation function
//     mutationFn: (roleIds) => deleteRole(roleIds),

//     // on success, refetch roles
//     onSuccess: (data) => {
//       console.log("✅ Role deleted:", data.message);
//       queryClient.invalidateQueries({ queryKey: ["roles"] });
//     },

//     // on error
//     onError: (error) => {
//       console.error("❌ Delete failed:", error.message);
//     },
//   });
// }
