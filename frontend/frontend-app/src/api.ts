import axios from "axios";

const DEFAULT_API_BASE =
  typeof window !== "undefined"
    ? `${window.location.protocol}//${window.location.hostname}:8000/api/v1`
    : "http://localhost:8000/api/v1";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? DEFAULT_API_BASE,
  withCredentials: true,
});

export default api;
