import api from "./axios";

export const registerUser = (userData) =>
  api.post("/auth/register", userData);

export const loginUser = (credentials) =>
  api.post("/auth/login", credentials);

export const logoutUser = () =>
  api.post("/auth/logout");

export const refreshSession = () =>
  api.post("/auth/refresh-token");

export const verifyEmail = (token) =>
  api.get("/auth/verify-email", {
    params: { token },
  });

export const resendVerification = (email) =>
  api.post("/auth/resend-verification", { email });

export const forgotPassword = (email) =>
  api.post("/auth/forgot-password", { email });

export const resetPassword = (data) =>
  api.post("/auth/reset-password", data);

export const getMyProfile = () =>
  api.get("/users/me");

export const updateMyProfile = (data) =>
  api.patch("/users/me", data);

export const changeMyPassword = (data) =>
  api.patch("/users/me/change-password", data);

export const deleteMyProfileImage = () =>
  api.delete("/users/me/profile-image");
