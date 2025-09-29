import axios from 'axios';

const httpClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});


// Session accessor function (should be set from app code)
// Global accessToken variable
let accessToken: string | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

httpClient.interceptors.request.use(
  (config) => {
    if (!config.headers) config.headers = {};
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

httpClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Example: Global error handling
    // if (error.response?.status === 401) { /* handle unauthorized */ }
    return Promise.reject(error);
  }
);

export default httpClient;
