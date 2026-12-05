import api from "./api.js";

export const getServerHealth = async () => {
  const response = await api.get("/health");
  return response.data;
};