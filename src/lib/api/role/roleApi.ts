import httpClient from "../httpClient";
import { DeleteRoleResponse, RoleResponse, Role } from "@/types/role";

export async function getRoles(
  page: number = 0, // Change from 1 to 0
  pageSize: number = 10,
  isActive?: number // Make optional since Postman doesn't use it
): Promise<RoleResponse> {
  const params = new URLSearchParams({
    page: page.toString(),
    limit: pageSize.toString(), // Change from page_size to limit
  });

  // Only add is_active if provided
  if (isActive !== undefined) {
    params.append("is_active", isActive.toString());
  }

  const response = await httpClient.get<RoleResponse>(
    `/roles/get-roles?${params}`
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

// export async function deleteRole(
//   roleIds: number[]
// ): Promise<DeleteRoleResponse> {
//   const response = await httpClient.request<DeleteRoleResponse>({
//     url: "/roles/delete-roles",
//     method: "DELETE",
//     data: { role_id: roleIds },
//   } as any); // cast config to skip over type mismatch
//   return response.data;
// }
