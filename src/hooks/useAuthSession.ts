import { getToken, getUserInfo } from "@/lib/utils/cookies";

export type AuthSessionStatus =
  | "authenticated"
  | "unauthenticated"
  | "loading";

export type AuthUserInfo = {
  role?: string;
  email?: string;
  name?: string;
  id?: number | string;
  permissions?: Array<{ f?: string; a?: string[] }>;
  data?: {
    permissions?: Array<{
      feature_name?: string;
      access_levels?: Array<{ access?: string }>;
    }>;
  };
  user?: {
    name?: string;
    email?: string;
  };
} & Record<string, unknown>;

export function useAuthSession(): {
  token: string | null | undefined;
  userInfo: AuthUserInfo;
  status: AuthSessionStatus;
} {
  const token = getToken();
  const userInfo = getUserInfo() as AuthUserInfo;
  const status: AuthSessionStatus = token
    ? "authenticated"
    : "unauthenticated";
  return { token, userInfo, status };
}
