// hooks/useRole.ts
import { useQuery } from "@tanstack/react-query";
import { RoleResponse, Role } from "@/types/role";
import {
  getRolePermissions,
  getRoles,
  GroupedPermissions,
} from "@/lib/api/role/roleApi";

export function useRole(
  page: number = 0, // Change from 1 to 0 (zero-based)
  limit: number = 10, // Change parameter name to match API
  {
    onError,
    onSuccess,
  }: {
    onError?: (error: Error) => void;
    onSuccess?: (data: RoleResponse) => void;
  } = {}
) {
  return useQuery<RoleResponse, Error>({
    queryKey: ["roles", page, limit], // Remove isActive since Postman doesn't use it
    queryFn: () => getRoles(page, limit), // Remove isActive parameter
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
