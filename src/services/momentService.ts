import api from "./api";
import type { Moment } from "../models/moment";

export const momentService = {
  // Lấy danh sách moments của sự kiện
  getMoments: async (eventId: number, page = 0, size = 10) => {
    const response: any = await api.get(`/events/${eventId}/moments`, {
      params: { page, size, sort: "postedAt,desc" },
    });
    return response?.content || response || [];
  },

  // Lấy moments của tôi
  getMyMoments: async (eventId: number): Promise<Moment[]> => {
    const response = await api.get(`/events/${eventId}/moments/me`);
    return Array.isArray(response) ? response : [];
  },

  // Tạo moment mới
  createMoment: async (
    eventId: number,
    data: { caption: string; imageUrl: string },
  ) => {
    return await api.post(`/events/${eventId}/moments`, data);
  },

  // Upload ảnh moment
  uploadImage: async (uri: string) => {
    const formData = new FormData();
    formData.append("image", {
      uri,
      type: "image/jpeg",
      name: "moment.jpg",
    } as any);

    const response = await api.post("/images/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response;
  },

  // Xóa moment
  deleteMoment: async (eventId: number, momentId: number) => {
    return await api.delete(`/events/${eventId}/moments/${momentId}`);
  },
};
