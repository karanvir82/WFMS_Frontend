import { LoginPayload, LoginResponse } from "@/types/userauth";
import { ForgotPasswordFormValues, ForgotPasswordResponse } from "@/types/userauth";
import httpClient from "../httpClient";
import { setToken } from "@/lib/utils/cookies";

export const loginUser = async (payload: LoginPayload): Promise<LoginResponse> => {
  const response = await httpClient.post<LoginResponse>("/login", payload);

  if (response.data?.data?.access_token) {
    setToken(response.data.data.access_token); 
  }

  return response.data;
};

export const requestPasswordReset = async (
  values: ForgotPasswordFormValues
): Promise<ForgotPasswordResponse> => {
   const response = await httpClient.post<ForgotPasswordResponse>('/forgot-password', values);
  // return response.data;

  // Mock success for this example:
  console.log('Requesting password reset for:', values.email);
  await new Promise((resolve) => setTimeout(resolve, 1000));
  return response.data;
};