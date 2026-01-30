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
import { toast } from "sonner";
import { retry } from "@reduxjs/toolkit/query";

//-----------------------------------------------------------------------------
// New interfaces for role update functionality
//------------------------------------------------------------------------------

// adjust path

export function useRole(
  options?: {
    page?: number;
    limit?: number;
    is_all?: boolean; // Changed from fetchAll to is_all
    enabled?: boolean; // Added enabled parameter for consistency
  },
  callbacks: {
    onError?: (error: Error) => void;
    onSuccess?: (data: RoleResponse) => void;
  } = {}
) {
  const { page, limit, is_all = false, enabled = true } = options || {};

  return useQuery<RoleResponse, Error>({
    queryKey: ["roles", page, limit, is_all],
    queryFn: () => getRoles({ page, limit, is_all }),
    enabled,
    meta: callbacks,
    retry: false,
    refetchOnWindowFocus: false,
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
    retry: false,
    refetchOnWindowFocus: false,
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
    retry: false,
  
  });

}
