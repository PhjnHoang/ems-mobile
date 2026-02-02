import React from "react";
import { View, Text, Image, TouchableOpacity } from "react-native";
import type { Event } from "../../models/event";

interface EventCardProps {
  event: Event;
  onPress?: () => void;
  variant?: "default" | "featured" | "compact";
}

export default function EventCard({
  event,
  onPress,
  variant = "default",
}: EventCardProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  if (variant === "featured") {
    return (
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.9}
        className="mr-4 w-72"
      >
        <View className="bg-dark-card rounded-3xl overflow-hidden border border-dark-border">
          {event.bannerImageUrl ? (
            <Image
              source={{ uri: event.bannerImageUrl }}
              className="w-full h-40"
              resizeMode="cover"
            />
          ) : (
            <View className="w-full h-40 bg-dark-lighter items-center justify-center">
              <Text className="text-4xl">🎉</Text>
            </View>
          )}

          {/* Gradient overlay */}
          <View className="absolute top-0 left-0 right-0 h-40 bg-gradient-to-t from-dark-card to-transparent" />

          {/* Featured badge */}
          {event.featured && (
            <View className="absolute top-3 left-3 bg-primary px-3 py-1 rounded-full">
              <Text className="text-dark text-xs font-bold">⭐ Nổi bật</Text>
            </View>
          )}

          <View className="p-4">
            <Text
              className="text-primary text-base font-bold mb-2"
              numberOfLines={2}
            >
              {event.eventName}
            </Text>

            <View className="flex-row items-center mb-1">
              <Text className="text-gray-400 text-xs">
                📅 {formatDate(event.startDate)}
              </Text>
            </View>

            <View className="flex-row items-center">
              <Text className="text-gray-500 text-xs" numberOfLines={1}>
                📍 {event.location}
              </Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  }

  if (variant === "compact") {
    return (
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.8}
        className="flex-row bg-dark-card rounded-2xl overflow-hidden border border-dark-border mb-3"
      >
        {event.bannerImageUrl ? (
          <Image
            source={{ uri: event.bannerImageUrl }}
            className="w-24 h-24"
            resizeMode="cover"
          />
        ) : (
          <View className="w-24 h-24 bg-dark-lighter items-center justify-center">
            <Text className="text-2xl">🎉</Text>
          </View>
        )}

        <View className="flex-1 p-3 justify-center">
          <Text className="text-white text-sm font-bold mb-1" numberOfLines={2}>
            {event.eventName}
          </Text>
          <Text className="text-gray-500 text-xs mb-1">
            📅 {formatDate(event.startDate)}
          </Text>
          <Text className="text-primary/70 text-xs" numberOfLines={1}>
            🏢 {event.organizerName}
          </Text>
        </View>
      </TouchableOpacity>
    );
  }

  // Default variant
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      className="bg-dark-card rounded-3xl overflow-hidden border border-dark-border mb-4"
    >
      {event.bannerImageUrl ? (
        <Image
          source={{ uri: event.bannerImageUrl }}
          className="w-full h-48"
          resizeMode="cover"
        />
      ) : (
        <View className="w-full h-48 bg-dark-lighter items-center justify-center">
          <Text className="text-5xl">🎉</Text>
        </View>
      )}

      {event.featured && (
        <View className="absolute top-3 right-3 bg-primary px-3 py-1 rounded-full">
          <Text className="text-dark text-xs font-bold">⭐ Nổi bật</Text>
        </View>
      )}

      <View className="p-4">
        <Text className="text-primary text-lg font-bold mb-2" numberOfLines={2}>
          {event.eventName}
        </Text>

        <Text className="text-gray-400 text-sm mb-3" numberOfLines={2}>
          {event.description}
        </Text>

        <View className="flex-row items-center mb-2">
          <Text className="text-gray-500 text-sm">📍 {event.location}</Text>
        </View>

        <View className="flex-row items-center mb-3">
          <Text className="text-gray-500 text-sm">
            📅 {formatDate(event.startDate)}
          </Text>
        </View>

        <View className="flex-row items-center justify-between pt-3 border-t border-dark-border">
          <Text className="text-primary/70 text-sm">
            🏢 {event.organizerName}
          </Text>
          <View className="bg-primary/20 px-4 py-2 rounded-full">
            <Text className="text-primary text-xs font-medium">
              Xem chi tiết →
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}
