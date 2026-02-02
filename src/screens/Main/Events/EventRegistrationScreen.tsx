import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { eventService } from "../../../services/eventService";
import type { Event } from "../../../models/event";
import type { Activity } from "../../../models/registration";
import { COLORS } from "../../../constants";

interface EventRegistrationScreenProps {
  event: Event;
  activities: Activity[];
  registeredActivityIds: number[]; // Thêm prop này
  onBack: () => void;
  onSuccess: () => void;
}

export default function EventRegistrationScreen({
  event,
  activities,
  registeredActivityIds, // Thêm prop này
  onBack,
  onSuccess,
}: EventRegistrationScreenProps) {
  const [selectedActivityIds, setSelectedActivityIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);

  // Lọc ra activities chưa đăng ký
  const availableActivities = activities.filter(
    (a) => !registeredActivityIds.includes(a.activityId),
  );

  const isAddingMore = registeredActivityIds.length > 0;

  const toggleActivity = (activityId: number) => {
    setSelectedActivityIds((prev) =>
      prev.includes(activityId)
        ? prev.filter((id) => id !== activityId)
        : [...prev, activityId],
    );
  };

  const selectAll = () => {
    if (selectedActivityIds.length === availableActivities.length) {
      setSelectedActivityIds([]);
    } else {
      setSelectedActivityIds(availableActivities.map((a) => a.activityId));
    }
  };

  const handleRegister = async () => {
    if (availableActivities.length > 0 && selectedActivityIds.length === 0) {
      Alert.alert("Thông báo", "Vui lòng chọn ít nhất một hoạt động");
      return;
    }

    const confirmMessage = isAddingMore
      ? `Bạn có chắc muốn đăng ký thêm ${selectedActivityIds.length} hoạt động?`
      : `Bạn có chắc muốn đăng ký tham gia sự kiện "${event.eventName}"?`;

    Alert.alert("Xác nhận đăng ký", confirmMessage, [
      { text: "Hủy", style: "cancel" },
      {
        text: "Đăng ký",
        onPress: async () => {
          setLoading(true);
          try {
            if (isAddingMore) {
              // Đăng ký bổ sung
              await eventService.addActivitiesToEvent(
                event.eventId,
                selectedActivityIds,
              );
            } else {
              // Đăng ký lần đầu
              await eventService.registerForEvent(
                event.eventId,
                selectedActivityIds,
              );
            }

            Alert.alert(
              "Đăng ký thành công! 🎉",
              isAddingMore
                ? "Đã đăng ký thêm hoạt động thành công!"
                : "Vé của bạn đang chờ duyệt. Bạn sẽ nhận được thông báo khi được xác nhận.",
              [{ text: "OK", onPress: onSuccess }],
            );
          } catch (err: any) {
            const message = err.response?.data?.message || "Đăng ký thất bại";
            Alert.alert("Lỗi", message);
          } finally {
            setLoading(false);
          }
        },
      },
    ]);
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-dark" edges={["top"]}>
      {/* Header */}
      <View className="flex-row items-center px-5 py-4 border-b border-dark-border">
        <TouchableOpacity onPress={onBack}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text className="text-white text-lg font-bold ml-4 flex-1">
          {isAddingMore ? "Đăng ký thêm hoạt động" : "Đăng ký sự kiện"}
        </Text>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="p-5">
          {/* Event Summary */}
          <View className="bg-dark-card rounded-2xl border border-dark-border p-4 mb-6">
            <Text className="text-primary text-lg font-bold mb-2">
              {event.eventName}
            </Text>
            <View className="flex-row items-center mb-1">
              <Ionicons name="calendar-outline" size={16} color={COLORS.gray} />
              <Text className="text-gray-400 text-sm ml-2">
                {new Date(event.startDate).toLocaleDateString("vi-VN")}
              </Text>
            </View>
            <View className="flex-row items-center">
              <Ionicons name="location-outline" size={16} color={COLORS.gray} />
              <Text className="text-gray-400 text-sm ml-2">
                {event.location}
              </Text>
            </View>
          </View>

          {/* Already Registered Activities */}
          {registeredActivityIds.length > 0 && (
            <View className="bg-green-500/10 border border-green-500/30 rounded-2xl p-4 mb-6">
              <Text className="text-green-400 font-medium mb-2">
                ✅ Đã đăng ký {registeredActivityIds.length} hoạt động
              </Text>
              <Text className="text-green-400/70 text-sm">
                Chọn thêm các hoạt động bên dưới để đăng ký bổ sung
              </Text>
            </View>
          )}

          {/* Activities Selection */}
          {availableActivities.length > 0 ? (
            <View>
              <View className="flex-row items-center justify-between mb-4">
                <Text className="text-white text-lg font-bold">
                  {isAddingMore
                    ? "Hoạt động có thể đăng ký thêm"
                    : "Chọn hoạt động tham gia"}
                </Text>
                <TouchableOpacity onPress={selectAll}>
                  <Text className="text-primary text-sm">
                    {selectedActivityIds.length === availableActivities.length
                      ? "Bỏ chọn"
                      : "Chọn tất cả"}
                  </Text>
                </TouchableOpacity>
              </View>

              {availableActivities.map((activity) => {
                const isSelected = selectedActivityIds.includes(
                  activity.activityId,
                );
                return (
                  <TouchableOpacity
                    key={activity.activityId}
                    onPress={() => toggleActivity(activity.activityId)}
                    className={`bg-dark-card rounded-2xl border p-4 mb-3 ${
                      isSelected ? "border-primary" : "border-dark-border"
                    }`}
                    activeOpacity={0.8}
                  >
                    <View className="flex-row items-start">
                      <View
                        className={`w-6 h-6 rounded-lg border-2 items-center justify-center mr-3 mt-0.5 ${
                          isSelected
                            ? "bg-primary border-primary"
                            : "border-gray-500"
                        }`}
                      >
                        {isSelected && (
                          <Ionicons
                            name="checkmark"
                            size={16}
                            color="#0A0A0A"
                          />
                        )}
                      </View>

                      <View className="flex-1">
                        <Text className="text-white font-medium mb-1">
                          {activity.activityName}
                        </Text>
                        <Text className="text-gray-400 text-sm mb-2">
                          {activity.description}
                        </Text>
                        <View className="flex-row flex-wrap">
                          <View className="bg-dark-lighter px-2 py-1 rounded mr-2 mb-1">
                            <Text className="text-gray-400 text-xs">
                              🕐 {formatTime(activity.startTime)} -{" "}
                              {formatTime(activity.endTime)}
                            </Text>
                          </View>
                          <View className="bg-dark-lighter px-2 py-1 rounded mb-1">
                            <Text className="text-gray-400 text-xs">
                              📍 {activity.roomOrVenue}
                            </Text>
                          </View>
                        </View>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          ) : activities.length === 0 ? (
            <View className="bg-dark-card rounded-2xl border border-dark-border p-6 items-center">
              <Ionicons
                name="checkmark-circle-outline"
                size={48}
                color={COLORS.primary}
              />
              <Text className="text-white font-medium mt-3">
                Sự kiện không có hoạt động riêng
              </Text>
              <Text className="text-gray-400 text-sm mt-1 text-center">
                Bạn sẽ được đăng ký tham gia toàn bộ sự kiện
              </Text>
            </View>
          ) : (
            <View className="bg-dark-card rounded-2xl border border-dark-border p-6 items-center">
              <Ionicons
                name="checkmark-done-circle"
                size={48}
                color="#22C55E"
              />
              <Text className="text-green-400 font-medium mt-3">
                Đã đăng ký tất cả hoạt động
              </Text>
              <Text className="text-gray-400 text-sm mt-1 text-center">
                Bạn đã đăng ký hết các hoạt động của sự kiện này
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Register Button */}
      {availableActivities.length > 0 && (
        <View className="px-5 py-4 border-t border-dark-border">
          <TouchableOpacity
            onPress={handleRegister}
            disabled={loading}
            className={`py-4 rounded-2xl flex-row items-center justify-center ${
              loading ? "bg-primary/50" : "bg-primary"
            }`}
          >
            {loading ? (
              <>
                <ActivityIndicator color="#0A0A0A" size="small" />
                <Text className="text-dark font-bold text-lg ml-2">
                  Đang xử lý...
                </Text>
              </>
            ) : (
              <>
                <Ionicons
                  name="checkmark-circle-outline"
                  size={22}
                  color="#0A0A0A"
                />
                <Text className="text-dark font-bold text-lg ml-2">
                  {isAddingMore
                    ? `Đăng ký thêm (${selectedActivityIds.length})`
                    : `Xác nhận đăng ký (${selectedActivityIds.length})`}
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}
