import { getUserInfo } from "@/lib/utils/cookies";
export interface Permission {
  f: string;
  a: string[];
}

export const getUserPermissions = (): Permission[] => {
  const userInfo = getUserInfo();
  return userInfo?.permissions || [];
};

export const hasAccess = (featureName: string, accessType: string = 'View'): boolean => {
  const permissions = getUserPermissions();
  const feature = permissions.find((p) => p.f === featureName);
  if (!feature) return false;
  return feature.a.includes(accessType);
};
