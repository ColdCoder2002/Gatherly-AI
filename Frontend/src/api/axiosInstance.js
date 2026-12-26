import axios from "axios";

export const API_BASE_URL = import.meta.env.VITE_API_URL || "/api/v1";

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

// A 401 from these endpoints means "wrong credentials", not "expired session".
const NO_REFRESH = ["/auth/login", "/auth/register", "/auth/refresh-token"];

// Refresh tokens are single use. Parallel requests that fail together must share
// one refresh call, otherwise the second call would invalidate the session.
let refreshRequest = null;

const refreshSession = () => {
  refreshRequest ??= axios
    .post(`${API_BASE_URL}/auth/refresh-token`, {}, { withCredentials: true })
    .finally(() => {
      refreshRequest = null;
    });
  return refreshRequest;
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const request = error.config;
    const canRefresh =
      error.response?.status === 401 &&
      !request._retry &&
      !NO_REFRESH.some((path) => request.url.startsWith(path));

    if (!canRefresh) return Promise.reject(error);

    request._retry = true;
    try {
      await refreshSession();
    } catch {
      // The original 401 is the useful error; ProtectedRoute handles the redirect.
      return Promise.reject(error);
    }
    return api(request);
  },
);

export const getErrorMessage = (error) =>
  error.response?.data?.message ||
  (!error.isAxiosError && error.message) ||
  "Something went wrong. Please try again.";

export default api;
