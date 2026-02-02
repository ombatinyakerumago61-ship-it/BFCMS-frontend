import axios from "axios";

const api = axios.create({
  baseURL: `${process.env.REACT_APP_API_URL || "https://bfcms-backend-production.up.railway.app"}/api`,
});

api.interceptors.request.use((req) => {
  const token = localStorage.getItem("bfcms_token");
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});

export default api;
