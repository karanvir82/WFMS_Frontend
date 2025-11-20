import { getToken, getUserInfo } from "@/lib/utils/cookies";

export function useAuthSession() {
  const token = getToken();
  const userInfo = getUserInfo();
  const status = token ? "authenticated" : "unauthenticated";
  return { token, userInfo, status };
}
