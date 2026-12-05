import api from "./api.js";
import { setAccessToken, clearAccessToken } from "./tokenStore.js";

// Login/register ke baad token memory mein rakho aur user wapas do
const handleAuth = (res) => {
  const { user, accessToken } = res.data.data;
  setAccessToken(accessToken);
  return user;
};

export const registerUser = async (payload) => handleAuth(await api.post("/auth/register", payload));
export const loginUser = async (payload) => handleAuth(await api.post("/auth/login", payload));

export const logoutUser = async () => {
  try {
    await api.post("/auth/logout");
  } finally {
    clearAccessToken();
  }
};

export const logoutAllDevices = async () => {
  try {
    await api.post("/auth/logout-all");
  } finally {
    clearAccessToken();
  }
};

export const forgotPassword = async (email) => (await api.post("/auth/forgot-password", { email })).data.message;

export const resetPassword = async (token, password) =>
  (await api.post(`/auth/reset-password/${token}`, { password })).data.message;

export const updateProfile = async (payload) => (await api.patch("/users/me", payload)).data.data.user;

export const changePassword = async (payload) => {
  const res = await api.patch("/users/me/password", payload);
  setAccessToken(res.data.data.accessToken); // naya session mila
  return res.data.message;
};