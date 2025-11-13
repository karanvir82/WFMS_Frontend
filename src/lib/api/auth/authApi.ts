import { LoginPayload, LoginResponse } from "@/types/userauth";
import httpClient from "../httpClient";
import { setToken } from "@/lib/utils/cookies";

export const loginUser = async (payload: LoginPayload): Promise<LoginResponse> => {
  const response = await httpClient.post<LoginResponse>("/login", payload);

  if (response.data?.data?.access_token) {
    setToken(response.data.data.access_token); 
  }

  return response.data;
};
