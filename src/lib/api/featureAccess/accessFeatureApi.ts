import {
  FeaturesAccessLevelsResponse,
  RoleCreatedResponse,
  UpdateRoleResponse,
} from "@/types/acessFeatures";
import httpClient from "../httpClient";


export const fetchFeaturesAccessLevels =
  async (): Promise<FeaturesAccessLevelsResponse> => {
    const response =
      await httpClient.get<FeaturesAccessLevelsResponse>("/features-access");
    return response.data;
  };

export async function createRole(payload: any): Promise<RoleCreatedResponse> {
  const response = await httpClient.post<RoleCreatedResponse>(
    "/roles/create-role",
    payload
  );
  return response.data;
}

export async function updateCreateRole(
  role_id: number,
  payload: any
): Promise<UpdateRoleResponse> {
  const response = await httpClient.put<UpdateRoleResponse>(`/roles/${role_id}`, payload);
  return response.data; // expected to contain { success, data, message }
}