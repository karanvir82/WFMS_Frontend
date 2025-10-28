// hooks/useRole.ts
import { useQuery } from "@tanstack/react-query";
import { RoleResponse, Role } from "@/types/role";
import type { DeleteRoleResponse } from "@/types/role";

import {
  getRolePermissions,
  getRoles,
  deleteRole,
  GroupedPermissions,
} from "@/lib/api/role/roleApi";
import { useMutation, useQueryClient } from "@tanstack/react-query";

//-----------------------------------------------------------------------------
// New interfaces for role update functionality
//------------------------------------------------------------------------------

// adjust path

export function useRole(
  options?: {
    page?: number;
    limit?: number;
    isActive?: number;
    fetchAll?: boolean; // Explicit flag for all roles
  },
  callbacks: {
    onError?: (error: Error) => void;
    onSuccess?: (data: RoleResponse) => void;
  } = {}
) {
  const { page, limit, isActive, fetchAll = false } = options || {};

  return useQuery<RoleResponse, Error>({
    queryKey: ["roles", page, limit, isActive, fetchAll],
    queryFn: () => getRoles({ page, limit, isActive, fetchAll }),
    meta: callbacks,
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

export function useDeleteRole() {
  const queryClient = useQueryClient();

  return useMutation<DeleteRoleResponse, Error, number[]>({
    // mutation function
    mutationFn: (roleIds) => deleteRole(roleIds),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["roles"] });
    },

    onError: (error) => {
      console.error("❌ Delete failed:", error.message);
    },
  });
}
