import * as SecureStore from "expo-secure-store";
import api from "./api";
import { STORAGE_KEYS } from "../constants";
import type { User, RegisterData, VerifyData } from "../models/user";

export const authService = {
  // Đăng nhập
  login: async (credentials: { email: string; password: string }) => {
    const response: any = await api.post("/auth/signin", credentials);
    const token = response.token || response.accessToken;
    if (token) {
      await SecureStore.setItemAsync(STORAGE_KEYS.ACCESS_TOKEN, token);
    }
    return response;
  },

  // Đăng ký
  register: async (data: RegisterData) => {
    const response = await api.post("/auth/signup", data);
    return response;
  },

  // Xác thực OTP
  verify: async (data: VerifyData) => {
    const response = await api.post("/auth/verify", data);
    return response;
  },

  // Quên mật khẩu - gửi email
  forgotPassword: async (email: string) => {
    const response = await api.post("/auth/forgot-password", { email });
    return response;
  },

  // Đổi mật khẩu
  changePassword: async (data: {
    oldPassword: string;
    newPassword: string;
  }) => {
    const response = await api.post("/auth/change-password", data);
    return response;
  },

  // Lấy thông tin user
  fetchCurrentUser: async (): Promise<User> => {
    return (await api.get("/users/me")) as unknown as User;
  },

  // Cập nhật profile
  updateProfile: async (data: Partial<User>) => {
    const response = await api.put("/users/me", data);
    return response;
  },

  // Upload avatar
  uploadAvatar: async (uri: string) => {
    const formData = new FormData();
    formData.append("image", {
      uri,
      type: "image/jpeg",
      name: "avatar.jpg",
    } as any);

    const response = await api.post("/images/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response;
  },

  // Đăng xuất
  logout: async (): Promise<void> => {
    try {
      await api.post("/auth/logout");
    } catch (error) {}
    await SecureStore.deleteItemAsync(STORAGE_KEYS.ACCESS_TOKEN);
  },

  getToken: async (): Promise<string | null> => {
    return await SecureStore.getItemAsync(STORAGE_KEYS.ACCESS_TOKEN);
  },

  isAuthenticated: async (): Promise<boolean> => {
    const token = await SecureStore.getItemAsync(STORAGE_KEYS.ACCESS_TOKEN);
    return !!token;
  },
};
