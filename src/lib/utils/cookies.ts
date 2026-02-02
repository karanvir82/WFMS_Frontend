import Cookies from "js-cookie";

const TOKEN_KEY = "access_token";
const USER_INFO = "user_info";

const isHttps = typeof window !== "undefined" && window.location.protocol === "https:";

const isSecureCookie =
  process.env.NODE_ENV === "production" && isHttps;

const compressUserInfo = (user: any) => {
  if (!user) return null;

  return {
    email: user.email,
    name: `${user.first_name || ""} ${user.last_name || ""}`.trim(),
    role: user.role, 
    id: user.id,
    permissions: user.permissions?.map((p: any) => ({
      f: p.feature_name,
      a: p.access_levels?.map((al: any) => al.access),
    })),
  };
};

export const setToken = (token: string, remember = false) => {
  const expires = remember ? 30 : 7;

  Cookies.set(TOKEN_KEY, token, {
    expires,
    secure: isSecureCookie,  
    sameSite: "lax",
    path: "/",
  });
};

export const getToken = (): string | undefined => Cookies.get(TOKEN_KEY);

export const removeToken = () => {
  Cookies.remove(TOKEN_KEY, {
    secure: isSecureCookie,
    sameSite: "lax",
    path: "/",
  });
};

export const setUserInfo = (user: unknown, remember = false) => {
  const expires = remember ? 30 : 7;
  const compactUser = compressUserInfo(user);

  Cookies.set(USER_INFO, JSON.stringify(compactUser), {
    expires,
    secure: isSecureCookie,
    sameSite: "lax",
    path: "/",
  });
};

export const getUserInfo = () => {
  const userInfo = Cookies.get(USER_INFO);
  return userInfo ? JSON.parse(userInfo) : null;
};

export const clearUserInfo = () => {
  Cookies.remove(USER_INFO, {
    secure: isSecureCookie,
    sameSite: "lax",
    path: "/",
  });
};

export const setRolesRefreshFlag = () => {
  Cookies.set("roles_should_refresh", "true");
};

export const getRolesRefreshFlag = (): boolean => {
  return Cookies.get("roles_should_refresh") === "true";
};

export const clearRolesRefreshFlag = () => {
  Cookies.remove("roles_should_refresh");
};
