export interface UpdateRoleAccessLevel {
  access_id: number;
  access: string;
  have_access: boolean;
}

export interface UpdateRoleFeature {
  feature_id: number;
  feature_name: string;
  is_active: number;
  access_levels: UpdateRoleAccessLevel[];
}

export interface UpdateRoleData {
  id: number;
  role_name: string;
  description: string;
  is_active: number;
  created_by: number;
  features: UpdateRoleFeature[];
}

export interface UpdateRoleResponse {
  code: number;
  message: string;
  data: UpdateRoleData;
  success: boolean;
}
export interface RoleAccessLevel {
  access_id: number;
  access: string;
}

export interface RoleFeature {
  feature_id: number;
  feature_name: string;
  access_levels: RoleAccessLevel[];
}

export interface RoleCreatedData {
  id: number;
  role_name: string;
  description: string | null;
  is_active: number;
  created_by: number;
  features: RoleFeature[];
}

export interface RoleCreatedResponse {
  code: number;
  message: string;
  data: RoleCreatedData;
  success: boolean;
}
export interface FeatureCreatedBy {
  id: number;
  name: string;
}

export interface FeatureItem {
  id: number;
  feature_name: string;
  created_by: FeatureCreatedBy;
  is_active: number;
  created_at: string;
}

export interface AccessLevelItem {
  id: number;
  access_name: string;
  created_by: FeatureCreatedBy;
  is_active: number;
  created_at: string;
}

export interface FeaturesAccessLevelsData {
  features: FeatureItem[];
  access_levels: AccessLevelItem[];
}

export interface FeaturesAccessLevelsResponse {
  code: number;
  message: string;
  data: FeaturesAccessLevelsData;
  success: boolean;
}