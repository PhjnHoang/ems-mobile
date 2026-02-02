import api from "./api";
import type { Post } from "../models/news";

export const newsService = {
  getPosts: async (page = 0, size = 20): Promise<Post[]> => {
    const response: any = await api.get("/posts", { params: { page, size } });
    const data = response?.content || response || [];
    return Array.isArray(data) ? data : [];
  },

  getPostBySlug: async (slug: string): Promise<Post> => {
    return (await api.get(`/posts/${slug}`)) as unknown as Post;
  },
};
