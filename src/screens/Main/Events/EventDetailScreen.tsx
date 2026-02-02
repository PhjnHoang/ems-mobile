import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { eventService } from "../../../services/eventService";
import type { Event } from "../../../models/event";
import type { Activity } from "../../../models/registration";
import type { User } from "../../../models/user";
import { COLORS, ROLES } from "../../../constants";

interface EventDetailScreenProps {
  eventSlug: string;
  user: User;
  onBack: () => void;
  onRegister: (event: Event, activities: Activity[]) => void;
  onMoments: (eventId: number, eventName: string) => void;
}

export default function EventDetailScreen({
  eventSlug,
  user,
  onBack,
  onRegister,
  onMoments,
}: EventDetailScreenProps) {
  const [event, setEvent] = useState<Event | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [registeredActivityIds, setRegisteredActivityIds] = useState<number[]>(
    [],
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isOrganizer =
    user.role === ROLES.ORGANIZER || user.role === ROLES.SUPER_ADMIN;
  const hasJoinedEvent = registeredActivityIds.length > 0;

  useEffect(() => {
    fetchEventDetail();
  }, [eventSlug]);

  const fetchEventDetail = async () => {
    try {
      const eventData = await eventService.getEventBySlug(eventSlug);
      setEvent(eventData);

      if (eventData.eventId) {
        const activitiesData = await eventService.getEventActivities(
          eventData.eventId,
        );
        setActivities(activitiesData);

        // Check if user already registered (only for USER role)
        if (!isOrganizer) {
          try {
            const myRegistered = await eventService.getMyRegisteredActivities(
              eventData.eventId,
            );
            setRegisteredActivityIds(
              myRegistered.map((a: Activity) => a.activityId),
            );
          } catch (err) {
            // User hasn't registered yet
          }
        }
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Không thể tải thông tin sự kiện",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterPress = () => {
    if (isOrganizer) {
      Alert.alert(
        "Không thể đăng ký",
        "Bạn là nhà tổ chức, không thể đăng ký tham gia sự kiện. Vui lòng sử dụng tài khoản người dùng để đăng ký.",
        [{ text: "Đã hiểu", style: "default" }],
      );
      return;
    }

    if (event && activities) {
      onRegister(event, activities);
    }
  };

  const handleMomentsPress = () => {
    if (event) {
      onMoments(event.eventId, event.eventName);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("vi-VN", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const openMaps = () => {
    if (event?.location) {
      const url = `https://maps.google.com/?q=${encodeURIComponent(event.location)}`;
      Linking.openURL(url);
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

  if (error || !event) {
    return (
      <SafeAreaView className="flex-1 bg-dark justify-center items-center px-6">
        <Ionicons name="alert-circle-outline" size={64} color="#EF4444" />
        <Text className="text-white text-lg mt-4">
          {error || "Không tìm thấy sự kiện"}
        </Text>
        <TouchableOpacity onPress={onBack} className="mt-6">
          <Text className="text-primary">Quay l��i</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const isExpired =
    new Date() > new Date(event.registrationDeadline || event.endDate);

  return (
    <SafeAreaView className="flex-1 bg-dark" edges={["top"]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Banner */}
        <View className="relative">
          {event.bannerImageUrl ? (
            <Image
              source={{ uri: event.bannerImageUrl }}
              className="w-full h-64"
              resizeMode="cover"
            />
          ) : (
            <View className="w-full h-64 bg-dark-lighter items-center justify-center">
              <Ionicons name="image-outline" size={64} color={COLORS.gray} />
            </View>
          )}

          <TouchableOpacity
            onPress={onBack}
            className="absolute top-4 left-4 w-10 h-10 bg-black/50 rounded-full items-center justify-center"
          >
            <Ionicons name="arrow-back" size={24} color="white" />
          </TouchableOpacity>

          {event.featured && (
            <View className="absolute top-4 right-4 bg-primary px-3 py-1 rounded-full">
              <Text className="text-dark text-xs font-bold">⭐ Nổi bật</Text>
            </View>
          )}

          <View className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-dark to-transparent" />
        </View>

        {/* Content */}
        <View className="px-5 -mt-8">
          <Text className="text-white text-2xl font-bold mb-4">
            {event.eventName}
          </Text>

          {/* Already Registered Badge */}
          {hasJoinedEvent && !isOrganizer && (
            <View className="bg-green-500/20 border border-green-500/30 rounded-2xl p-4 mb-4 flex-row items-center">
              <Ionicons name="checkmark-circle" size={24} color="#22C55E" />
              <View className="ml-3 flex-1">
                <Text className="text-green-400 font-medium">
                  Bạn đã đăng ký sự kiện này
                </Text>
                <Text className="text-green-400/70 text-sm">
                  Đã đăng ký {registeredActivityIds.length} hoạt động
                </Text>
              </View>
              <TouchableOpacity
                onPress={handleMomentsPress}
                className="bg-green-500/30 px-3 py-2 rounded-xl"
              >
                <Text className="text-green-400 text-xs">📸 Moments</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Organizer Notice */}
          {isOrganizer && (
            <View className="bg-yellow-500/20 border border-yellow-500/30 rounded-2xl p-4 mb-4 flex-row items-center">
              <Ionicons name="information-circle" size={24} color="#FBBF24" />
              <View className="ml-3 flex-1">
                <Text className="text-yellow-400 font-medium">
                  Bạn là nhà tổ chức
                </Text>
                <Text className="text-yellow-400/70 text-sm">
                  Không thể đăng ký tham gia sự kiện
                </Text>
              </View>
            </View>
          )}

          {/* Info Cards */}
          <View className="bg-dark-card rounded-2xl border border-dark-border p-4 mb-4">
            <View className="flex-row items-center mb-4">
              <View className="w-12 h-12 bg-primary/20 rounded-xl items-center justify-center">
                <Ionicons
                  name="calendar-outline"
                  size={24}
                  color={COLORS.primary}
                />
              </View>
              <View className="ml-4 flex-1">
                <Text className="text-white font-medium">
                  {formatDate(event.startDate)}
                </Text>
                <Text className="text-gray-400 text-sm">
                  {formatTime(event.startDate)} - {formatTime(event.endDate)}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              onPress={openMaps}
              className="flex-row items-center mb-4"
            >
              <View className="w-12 h-12 bg-blue-500/20 rounded-xl items-center justify-center">
                <Ionicons name="location-outline" size={24} color="#60A5FA" />
              </View>
              <View className="ml-4 flex-1">
                <Text className="text-white font-medium">{event.location}</Text>
                <Text className="text-primary text-sm">Mở bản đồ →</Text>
              </View>
            </TouchableOpacity>

            <View className="flex-row items-center">
              <View className="w-12 h-12 bg-green-500/20 rounded-xl items-center justify-center">
                <Ionicons name="business-outline" size={24} color="#34D399" />
              </View>
              <View className="ml-4 flex-1">
                <Text className="text-white font-medium">
                  {event.organizerName}
                </Text>
                <Text className="text-gray-400 text-sm">Nhà tổ chức</Text>
              </View>
            </View>
          </View>

          {/* Description */}
          <View className="bg-dark-card rounded-2xl border border-dark-border p-4 mb-4">
            <Text className="text-white font-bold text-lg mb-3">
              Giới thiệu
            </Text>
            <Text className="text-gray-400 leading-6">{event.description}</Text>
          </View>

          {/* Activities */}
          {activities.length > 0 && (
            <View className="bg-dark-card rounded-2xl border border-dark-border p-4 mb-4">
              <Text className="text-white font-bold text-lg mb-3">
                Hoạt động ({activities.length})
              </Text>
              {activities.map((activity, index) => {
                const isRegistered = registeredActivityIds.includes(
                  activity.activityId,
                );
                return (
                  <View
                    key={activity.activityId}
                    className={`py-3 ${index < activities.length - 1 ? "border-b border-dark-border" : ""}`}
                  >
                    <View className="flex-row items-start">
                      {isRegistered && (
                        <View className="mr-2 mt-1">
                          <Ionicons
                            name="checkmark-circle"
                            size={16}
                            color="#22C55E"
                          />
                        </View>
                      )}
                      <View className="flex-1">
                        <Text
                          className={`font-medium ${isRegistered ? "text-green-400" : "text-primary"}`}
                        >
                          {activity.activityName}
                        </Text>
                        <Text className="text-gray-400 text-sm mt-1">
                          {activity.description}
                        </Text>
                        <View className="flex-row mt-2">
                          <Text className="text-gray-500 text-xs">
                            🕐 {formatTime(activity.startTime)} -{" "}
                            {formatTime(activity.endTime)}
                          </Text>
                          <Text className="text-gray-500 text-xs ml-4">
                            📍 {activity.roomOrVenue}
                          </Text>
                        </View>
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>
          )}

          {/* Deadline */}
          {event.registrationDeadline && (
            <View className="bg-yellow-500/10 border border-yellow-500/30 rounded-2xl p-4 mb-4 flex-row items-center">
              <Ionicons name="time-outline" size={24} color="#FBBF24" />
              <View className="ml-3">
                <Text className="text-yellow-400 font-medium">Hạn đăng ký</Text>
                <Text className="text-yellow-400/70 text-sm">
                  {formatDate(event.registrationDeadline)}
                </Text>
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Bottom Button */}
      <View className="px-5 py-4 border-t border-dark-border bg-dark">
        {isOrganizer ? (
          // Organizer: Chỉ xem, không đăng ký
          <View className="bg-gray-600/50 py-4 rounded-2xl flex-row items-center justify-center">
            <Ionicons name="eye-outline" size={22} color="#9CA3AF" />
            <Text className="text-gray-400 font-bold text-lg ml-2">
              Chỉ xem (Nhà tổ chức)
            </Text>
          </View>
        ) : hasJoinedEvent ? (
          // User đã đăng ký: Hiện nút đăng ký bổ sung hoặc xem moments
          <View className="flex-row space-x-3">
            <TouchableOpacity
              onPress={handleRegisterPress}
              className="flex-1 bg-primary/20 border border-primary py-4 rounded-2xl flex-row items-center justify-center"
            >
              <Ionicons
                name="add-circle-outline"
                size={22}
                color={COLORS.primary}
              />
              <Text className="text-primary font-bold text-base ml-2">
                Đăng ký thêm
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleMomentsPress}
              className="flex-1 bg-primary py-4 rounded-2xl flex-row items-center justify-center"
            >
              <Ionicons name="camera-outline" size={22} color="#0A0A0A" />
              <Text className="text-dark font-bold text-base ml-2">
                Moments
              </Text>
            </TouchableOpacity>
          </View>
        ) : isExpired ? (
          // Hết hạn
          <View className="bg-gray-600 py-4 rounded-2xl flex-row items-center justify-center">
            <Ionicons name="close-circle-outline" size={22} color="#9CA3AF" />
            <Text className="text-gray-400 font-bold text-lg ml-2">
              Đã hết hạn đăng ký
            </Text>
          </View>
        ) : (
          // User chưa đăng ký
          <TouchableOpacity
            onPress={handleRegisterPress}
            className="bg-primary py-4 rounded-2xl flex-row items-center justify-center"
          >
            <Ionicons name="ticket-outline" size={22} color="#0A0A0A" />
            <Text className="text-dark font-bold text-lg ml-2">
              Đăng ký tham gia
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}
