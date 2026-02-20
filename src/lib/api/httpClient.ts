import axios from "axios";
import { clearUserInfo, getToken, removeToken } from "../utils/cookies";
import { unauthorizedModal } from "@/utils/constants";

const httpClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
  timeout: 10000,
  headers: { "Content-Type": "application/json" },
});

httpClient.interceptors.request.use(
  (config) => {
    if (!config.headers) config.headers = {};
    const token = getToken();
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);


httpClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      removeToken();
      clearUserInfo();
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent(unauthorizedModal));
      }
    }
    return Promise.reject(error);
  }
);

export default httpClient;
