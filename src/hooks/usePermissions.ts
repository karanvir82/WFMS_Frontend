// hooks/usePermissions.ts
"use client";
import { useAuthSession } from "@/hooks/useAuthSession";
import {
  approve,
  create,
  Delete,
  edit,
  full_access,
  view,
} from "@/utils/routerConstant ";

export type PermissionAction =
  | typeof view
  | typeof create
  | typeof edit
  | typeof Delete
  | typeof approve
  | typeof full_access;

type CompressedPermission = { f: string; a: string[] };
type FullPermission = {
  feature_name: string;
  access_levels: Array<{ access: string }>;
};
type PermissionRecord = CompressedPermission | FullPermission;

// Map backend permission names to our normalized actions
const permissionMap: Record<string, PermissionAction> = {
  view: view,
  View: view,
  create: create,
  Create: create,
  edit: edit,
  Edit: edit,
  delete: Delete,
  Delete: Delete,
  approve: approve,
  Approve: approve,
  full_access: full_access,
};

export function usePermissions() {
  const { userInfo } = useAuthSession();

  // Get permissions array - your cookies use compressed format with f/a
  const getPermissionsArray = (): PermissionRecord[] => {
    // Check cookie structure (compressed format)
    if (userInfo?.permissions)
      return userInfo.permissions as PermissionRecord[];
    // Check API structure (full format)
    if (userInfo?.data?.permissions)
      return userInfo.data.permissions as PermissionRecord[];
    return [];
  };

  const hasPermission = (
    featureName: string,
    action: PermissionAction
  ): boolean => {
    const perms = getPermissionsArray();

    if (perms.length === 0) return false;

    // Check compressed format first (f/a)
    const compressed = perms.find(
      (perm) => "f" in perm && perm.f === featureName
    );
    if (compressed && "a" in compressed) {
      // If user has full access, they have all permissions
      if (compressed.a.includes(full_access)) {
        return true;
      }
      return compressed.a.some((a: string) => permissionMap[a] === action);
    }

    // Check full format as fallback
    const full = perms.find(
      (perm) => "feature_name" in perm && perm.feature_name === featureName
    );
    if (full && "access_levels" in full) {
      if (
        full.access_levels.some(
          (access: any) => permissionMap[access.access] === full_access
        )
      ) {
        return true;
      }
      return full.access_levels.some(
        (access: any) => permissionMap[access.access] === action
      );
    }

    return false;
  };

  const getFeaturePermissions = (featureName: string): PermissionAction[] => {
    const perms = getPermissionsArray();

    if (perms.length === 0) return [];

    // Check compressed format first (f/a)
    const compressed = perms.find(
      (perm) => "f" in perm && perm.f === featureName
    );
    if (compressed && "a" in compressed) {
      const permissions: PermissionAction[] = [];
      compressed.a.forEach((a: string) => {
        const mappedAction = permissionMap[a];
        if (mappedAction && !permissions.includes(mappedAction)) {
          permissions.push(mappedAction);
        }
      });
      return permissions;
    }

    // Check full format as fallback
    const full = perms.find(
      (perm) => "feature_name" in perm && perm.feature_name === featureName
    );
    if (full && "access_levels" in full) {
      const permissions: PermissionAction[] = [];
      full.access_levels.forEach((access: any) => {
        const mappedAction = permissionMap[access.access];
        if (mappedAction && !permissions.includes(mappedAction)) {
          permissions.push(mappedAction);
        }
      });
      return permissions;
    }

    return [];
  };

  return {
    hasPermission,
    getFeaturePermissions,
  };
}
