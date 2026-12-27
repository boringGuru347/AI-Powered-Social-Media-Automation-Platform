import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

function isAuthRoute(url) {
  if (!url) {
    return false;
  }

  if (
    url.includes("/auth/login") ||
    url.includes("/auth/register") ||
    url.includes("/auth/google") ||
    url.includes("/auth/logout")
  ) {
    return true;
  }

  return false;
}

function handleResponseSuccess(response) {
  return response;
}

function handleResponseError(error) {
  let status = null;
  let requestUrl = "";

  if (error.response) {
    status = error.response.status;
  }

  if (error.config && error.config.url) {
    requestUrl = error.config.url;
  }

  if (status === 401 && !isAuthRoute(requestUrl)) {
    const existingToken = localStorage.getItem("token");

    if (existingToken) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      sessionStorage.setItem("authMessage", "Please log in again.");
      window.location.href = "/";
    }
  }

  return Promise.reject(error);
}

api.interceptors.response.use(handleResponseSuccess, handleResponseError);

export default api;