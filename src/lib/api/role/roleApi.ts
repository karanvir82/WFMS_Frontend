import httpClient from "../httpClient";
import { DeleteRoleResponse, RoleResponse, Role } from "@/types/role";

export async function getRoles(params: {
  page?: number;
  limit?: number;
  isActive?: number;
  fetchAll?: boolean;
}): Promise<RoleResponse> {
  const searchParams = new URLSearchParams();

  if (!params.fetchAll) {
    if (params.page !== undefined)
      searchParams.append("page", params.page.toString());
    if (params.limit !== undefined)
      searchParams.append("page_size", params.limit.toString());
  }

  if (params.isActive !== undefined) {
    searchParams.append("is_active", params.isActive.toString());
  }

  const query = searchParams.toString() ? `?${searchParams}` : "";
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
