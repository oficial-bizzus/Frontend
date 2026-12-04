import axios from "axios";

// URL del backend. Se puede cambiar con VITE_API_URL (ver .env.example)
// sin tocar el código.
export const API_URL =
    import.meta.env.VITE_API_URL || "http://localhost:3001/api/v1";

const api = axios.create({
    baseURL: API_URL,
    withCredentials: true
});

export default api;
