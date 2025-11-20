export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginFormValues extends LoginPayload {
  rememberMe: boolean;
}

export interface AccessLevel {
  access_id?: number;
  access: string;
}

export interface Permission {
  feature_id?: number;
  feature_name: string;
  access_levels: AccessLevel[];
}

export interface User {
  user_id?: number;
  email: string;
  first_name: string;
  last_name: string;
  short_name?: string;
  role: string;
  role_id?: number;
  permissions: Permission[];
}

export interface LoginResponse {
  code: number;
  message: string;
  data: {
    access_token: string;
    refresh_token: string;
    user: User;
  };
  success: boolean;
}

export interface ForgotPasswordFormValues {
  email: string;
}

export interface ForgotPasswordResponse {
  code: number;
  message: string;
  data?: null;
  success: boolean;
}

export  interface ResetPasswordFormValues {
  password: string;
  confirmPassword: string;
}

 export interface UpdateUserResponse {
  success: boolean;
  message: string;
}
