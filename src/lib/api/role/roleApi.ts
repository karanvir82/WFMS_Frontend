import httpClient from "../httpClient";
import { DeleteRoleResponse, RoleResponse, Role } from "@/types/role";

export async function getRoles(params?: {
  page?: number;
  limit?: number;
  is_all?: boolean; // Changed from fetchAll to is_all
  // isActive is now implicit - always 1 (active)
}): Promise<RoleResponse> {
  const searchParams = new URLSearchParams();

  // Always fetch active roles (is_active = 1)
  searchParams.append("is_active", "1");

  // Only add is_all parameter when fetching all roles
  if (params?.is_all === true) {
    searchParams.append("is_all", "true");
  }

  // For pagination mode (is_all is false or undefined)
  // We should still send page and limit parameters
  if (params?.page !== undefined) {
    searchParams.append("page", params.page.toString());
  }

  if (params?.limit !== undefined) {
    searchParams.append("page_size", params.limit.toString());
  }

  const query = searchParams.toString() ? `?${searchParams.toString()}` : "";
  const response = await httpClient.get<RoleResponse>(
    `/roles/get-roles${query}`
  );
  return response.data;
}

export interface GroupedPermissions {
  [featureName: string]: string[];
}

export async function getRolePermissions(
  roleId: number
): Promise<GroupedPermissions> {
  const response = await httpClient.get<{ data: Role }>(
    `/roles/get-role/${roleId}`
  );
  const role = response.data.data;

  const groupedPermissions: GroupedPermissions = role.features.reduce(
    (acc, feature) => {
      acc[feature.feature_name] = feature.access_levels.map(
        (access) => access.access
      );
      return acc;
    },
    {} as GroupedPermissions
  );

  return groupedPermissions;
}

export async function deleteRole(
  roleIds: number[]
): Promise<DeleteRoleResponse> {
  const response = await httpClient.request<DeleteRoleResponse>({
    url: "/roles/delete-roles",
    method: "DELETE",
    data: { role_id: roleIds },
  } as any); // cast config to skip over type mismatch
  return response.data;
}
