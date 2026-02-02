import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
  Image,
  Linking,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import api from "../../../services/api";
import EventCard from "../../../components/ui/EventCard";
import type { Event } from "../../../models/event";
import type { Post } from "../../../models/news";
import type { User } from "../../../models/user";
import type { RootStackParamList } from "../../../navigation/AppNavigator";
import { COLORS, ROLES } from "../../../constants";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

interface HomeScreenProps {
  user: User;
}

export default function HomeScreen({ user }: HomeScreenProps) {
  const navigation = useNavigation<NavigationProp>();
  const [featuredEvents, setFeaturedEvents] = useState<Event[]>([]);
  const [upcomingEvents, setUpcomingEvents] = useState<Event[]>([]);
  const [news, setNews] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const isOrganizer =
    user.role === ROLES.ORGANIZER || user.role === ROLES.SUPER_ADMIN;

  const fetchData = async () => {
    try {
      const [featuredRes, publicRes, newsRes] = await Promise.all([
        api.get("/events/featured").catch(() => []),
        api.get("/events/public").catch(() => []),
        api
          .get("/posts", { params: { page: 0, size: 5 } })
          .catch(() => ({ content: [] })),
      ]);

      setFeaturedEvents(
        Array.isArray(featuredRes) ? featuredRes.slice(0, 5) : [],
      );
      setUpcomingEvents(Array.isArray(publicRes) ? publicRes.slice(0, 5) : []);

      const newsData = (newsRes as any)?.content || newsRes || [];
      setNews(Array.isArray(newsData) ? newsData.slice(0, 3) : []);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const handleEventPress = (event: Event) => {
    navigation.navigate("EventDetail", {
      eventSlug: event.slug || event.eventId.toString(),
    });
  };

  const handleQuickAction = (action: string) => {
    switch (action) {
      case "events":
        // Navigate to Events tab - handled by tab navigation
        break;
      case "tickets":
        if (!isOrganizer) {
          // Navigate to Tickets tab
        }
        break;
      case "news":
        // Navigate to News
        break;
      case "scan":
        if (isOrganizer) {
          // Open scanner - handled in MainTabs
        }
        break;
    }
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-dark justify-center items-center">
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text className="text-white mt-4">Đang tải...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-dark" edges={["top"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.primary}
            colors={[COLORS.primary]}
          />
        }
      >
        {/* Header */}
        <View className="px-5 pt-4 pb-6">
          <View className="flex-row items-center justify-between">
            <View className="flex-1">
              <Text className="text-gray-400 text-sm">Xin chào 👋</Text>
              <Text className="text-white text-2xl font-bold">
                {user.username}
              </Text>
              {isOrganizer && (
                <View className="bg-primary/20 px-2 py-1 rounded-full self-start mt-1">
                  <Text className="text-primary text-xs">🏢 Nhà tổ chức</Text>
                </View>
              )}
            </View>

            <TouchableOpacity className="w-12 h-12 bg-dark-card rounded-full items-center justify-center border border-dark-border">
              {user.avatarUrl ? (
                <Image
                  source={{ uri: user.avatarUrl }}
                  className="w-12 h-12 rounded-full"
                />
              ) : (
                <Text className="text-primary text-lg font-bold">
                  {user.username?.charAt(0).toUpperCase()}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Quick Actions */}
        <View className="px-5 mb-6">
          <View className="flex-row justify-between">
            {(isOrganizer
              ? [
                  {
                    icon: "calendar",
                    label: "Sự kiện",
                    color: "#B5A65F",
                    action: "events",
                  },
                  {
                    icon: "qr-code",
                    label: "Scan QR",
                    color: "#60A5FA",
                    action: "scan",
                  },
                  {
                    icon: "newspaper",
                    label: "Tin tức",
                    color: "#34D399",
                    action: "news",
                  },
                  {
                    icon: "stats-chart",
                    label: "Thống kê",
                    color: "#F472B6",
                    action: "stats",
                  },
                ]
              : [
                  {
                    icon: "calendar",
                    label: "Sự kiện",
                    color: "#B5A65F",
                    action: "events",
                  },
                  {
                    icon: "ticket",
                    label: "Vé của tôi",
                    color: "#60A5FA",
                    action: "tickets",
                  },
                  {
                    icon: "newspaper",
                    label: "Tin tức",
                    color: "#34D399",
                    action: "news",
                  },
                  {
                    icon: "heart",
                    label: "Yêu thích",
                    color: "#F472B6",
                    action: "favorites",
                  },
                ]
            ).map((item, index) => (
              <TouchableOpacity
                key={index}
                className="items-center"
                activeOpacity={0.7}
                onPress={() => handleQuickAction(item.action)}
              >
                <View
                  className="w-14 h-14 rounded-2xl items-center justify-center mb-2"
                  style={{ backgroundColor: `${item.color}20` }}
                >
                  <Ionicons
                    name={item.icon as any}
                    size={24}
                    color={item.color}
                  />
                </View>
                <Text className="text-gray-400 text-xs">{item.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Featured Events */}
        {featuredEvents.length > 0 && (
          <View className="mb-6">
            <View className="flex-row items-center justify-between px-5 mb-4">
              <Text className="text-white text-lg font-bold">
                ⭐ Sự kiện nổi bật
              </Text>
              <TouchableOpacity onPress={() => {}}>
                <Text className="text-primary text-sm">Xem tất cả</Text>
              </TouchableOpacity>
            </View>

            <FlatList
              data={featuredEvents}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 20 }}
              keyExtractor={(item) => `featured-${item.eventId}`}
              renderItem={({ item }) => (
                <EventCard
                  event={item}
                  variant="featured"
                  onPress={() => handleEventPress(item)}
                />
              )}
            />
          </View>
        )}

        {/* About Section */}
        <View className="mx-5 mb-6 bg-dark-card rounded-3xl border border-dark-border p-5">
          <Text className="text-white text-lg font-bold mb-3">🎯 Về EMS</Text>
          <Text className="text-gray-400 text-sm leading-6">
            EMS - Event Management System là hệ thống quản lý sự kiện chuyên
            nghiệp, giúp bạn dễ dàng tìm kiếm, đăng ký và tham gia các sự kiện
            hấp dẫn.
          </Text>
          <View className="flex-row mt-4">
            <View className="flex-1 items-center">
              <Text className="text-primary text-2xl font-bold">100+</Text>
              <Text className="text-gray-500 text-xs">Sự kiện</Text>
            </View>
            <View className="flex-1 items-center">
              <Text className="text-primary text-2xl font-bold">50+</Text>
              <Text className="text-gray-500 text-xs">Đối tác</Text>
            </View>
            <View className="flex-1 items-center">
              <Text className="text-primary text-2xl font-bold">10K+</Text>
              <Text className="text-gray-500 text-xs">Người dùng</Text>
            </View>
          </View>
        </View>

        {/* Upcoming Events */}
        <View className="px-5 mb-6">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-white text-lg font-bold">📅 Sắp diễn ra</Text>
            <TouchableOpacity>
              <Text className="text-primary text-sm">Xem tất cả</Text>
            </TouchableOpacity>
          </View>

          {upcomingEvents.length > 0 ? (
            upcomingEvents.map((event) => (
              <EventCard
                key={`upcoming-${event.eventId}`}
                event={event}
                variant="compact"
                onPress={() => handleEventPress(event)}
              />
            ))
          ) : (
            <View className="items-center py-10">
              <Text className="text-5xl mb-3">📭</Text>
              <Text className="text-gray-500">Không có sự kiện sắp tới</Text>
            </View>
          )}
        </View>

        {/* News Section */}
        {news.length > 0 && (
          <View className="px-5 mb-6">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-white text-lg font-bold">
                📰 Tin tức mới
              </Text>
              <TouchableOpacity>
                <Text className="text-primary text-sm">Xem tất cả</Text>
              </TouchableOpacity>
            </View>

            {news.map((post) => (
              <TouchableOpacity
                key={post.id}
                className="bg-dark-card rounded-2xl border border-dark-border mb-3 overflow-hidden"
                activeOpacity={0.8}
              >
                <View className="flex-row">
                  {post.thumbnailUrl && (
                    <Image
                      source={{ uri: post.thumbnailUrl }}
                      className="w-24 h-24"
                      resizeMode="cover"
                    />
                  )}
                  <View className="flex-1 p-3 justify-center">
                    <Text className="text-white font-medium" numberOfLines={2}>
                      {post.title}
                    </Text>
                    <Text
                      className="text-gray-500 text-xs mt-1"
                      numberOfLines={1}
                    >
                      {post.summary}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Contact Section */}
        <View className="mx-5 mb-8 bg-dark-card rounded-3xl border border-dark-border p-5">
          <Text className="text-white text-lg font-bold mb-3">📞 Liên hệ</Text>
          <TouchableOpacity
            className="flex-row items-center mb-3"
            onPress={() => Linking.openURL("mailto:support@ems.com")}
          >
            <Ionicons name="mail-outline" size={20} color={COLORS.primary} />
            <Text className="text-gray-400 ml-3">support@ems.com</Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="flex-row items-center"
            onPress={() => Linking.openURL("https://ems.webie.com.vn")}
          >
            <Ionicons name="globe-outline" size={20} color={COLORS.primary} />
            <Text className="text-gray-400 ml-3">ems.webie.com.vn</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
