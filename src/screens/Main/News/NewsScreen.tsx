import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import api from "../../../services/api";
import type { Post } from "../../../models/news";
import { COLORS } from "../../../constants";

export default function NewsScreen() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchPosts = async () => {
    try {
      const response: any = await api.get("/posts", {
        params: { page: 0, size: 20 },
      });
      const data = response?.content || response || [];
      setPosts(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching posts:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchPosts();
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const renderPost = ({ item }: { item: Post }) => (
    <TouchableOpacity
      className="bg-dark-card rounded-3xl overflow-hidden border border-dark-border mb-4"
      activeOpacity={0.8}
    >
      {item.thumbnailUrl ? (
        <Image
          source={{ uri: item.thumbnailUrl }}
          className="w-full h-48"
          resizeMode="cover"
        />
      ) : (
        <View className="w-full h-48 bg-dark-lighter items-center justify-center">
          <Text className="text-5xl">📰</Text>
        </View>
      )}

      <View className="p-4">
        <Text className="text-primary text-lg font-bold mb-2" numberOfLines={2}>
          {item.title}
        </Text>

        <Text className="text-gray-400 text-sm mb-3" numberOfLines={3}>
          {item.summary}
        </Text>

        <View className="flex-row items-center justify-between pt-3 border-t border-dark-border">
          <View className="flex-row items-center">
            <View className="w-8 h-8 bg-primary/20 rounded-full items-center justify-center mr-2">
              <Text className="text-primary text-xs font-bold">
                {item.authorName?.charAt(0) || "A"}
              </Text>
            </View>
            <Text className="text-gray-500 text-xs">
              {item.authorName || "Admin"}
            </Text>
          </View>
          <Text className="text-gray-600 text-xs">
            📅 {formatDate(item.createdAt)}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-dark justify-center items-center">
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text className="text-white mt-4">Đang tải tin tức...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-dark" edges={["top"]}>
      {/* Header */}
      <View className="px-5 pt-4 pb-4">
        <Text className="text-white text-2xl font-bold">📰 Tin tức</Text>
        <Text className="text-gray-500 text-sm mt-1">
          {posts.length} bài viết
        </Text>
      </View>

      <FlatList
        data={posts}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.primary}
            colors={[COLORS.primary]}
          />
        }
        renderItem={renderPost}
        ListEmptyComponent={
          <View className="items-center py-20">
            <Text className="text-5xl mb-4">📭</Text>
            <Text className="text-gray-500 text-lg">Chưa có tin tức nào</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}
