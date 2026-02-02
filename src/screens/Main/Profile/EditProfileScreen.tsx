import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Image,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { authService } from "../../../services/authService";
import type { User } from "../../../models/user";
import { COLORS } from "../../../constants";

interface EditProfileScreenProps {
  user: User;
  onBack: () => void;
  onSave: (updatedUser: User) => void;
}

export default function EditProfileScreen({
  user,
  onBack,
  onSave,
}: EditProfileScreenProps) {
  const [formData, setFormData] = useState({
    username: user.username || "",
    phoneNumber: user.phoneNumber || "",
    address: user.address || "",
    gender: user.gender || "MALE",
    dateOfBirth: user.dateOfBirth?.split("T")[0] || "",
  });
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setAvatarUri(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    if (!formData.username.trim()) {
      setError("Vui lòng nhập tên người dùng");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      let avatarUrl = user.avatarUrl;

      // Upload avatar mới nếu có
      if (avatarUri) {
        const uploadResult: any = await authService.uploadAvatar(avatarUri);
        avatarUrl = uploadResult.url || uploadResult.secure_url || uploadResult;
      }

      // Cập nhật profile
      const updateData = {
        ...formData,
        avatarUrl,
      };

      await authService.updateProfile(updateData);

      // Lấy lại thông tin user mới
      const updatedUser = await authService.fetchCurrentUser();

      Alert.alert("Thành công", "Cập nhật hồ sơ thành công!", [
        { text: "OK", onPress: () => onSave(updatedUser) },
      ]);
    } catch (err: any) {
      const message = err.response?.data?.message || "Cập nhật thất bại";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const displayAvatar = avatarUri || user.avatarUrl;

  return (
    <SafeAreaView className="flex-1 bg-dark" edges={["top"]}>
      {/* Header */}
      <View className="flex-row items-center justify-between px-5 py-4 border-b border-dark-border">
        <TouchableOpacity onPress={onBack} className="flex-row items-center">
          <Ionicons name="arrow-back" size={24} color={COLORS.primary} />
          <Text className="text-primary ml-2">Hủy</Text>
        </TouchableOpacity>
        <Text className="text-white text-lg font-bold">Chỉnh sửa hồ sơ</Text>
        <TouchableOpacity onPress={handleSave} disabled={loading}>
          {loading ? (
            <ActivityIndicator size="small" color={COLORS.primary} />
          ) : (
            <Text className="text-primary font-bold">Lưu</Text>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="p-5">
          {/* Avatar */}
          <View className="items-center mb-8">
            <TouchableOpacity onPress={pickImage} activeOpacity={0.8}>
              <View className="relative">
                {displayAvatar ? (
                  <Image
                    source={{ uri: displayAvatar }}
                    className="w-28 h-28 rounded-full"
                  />
                ) : (
                  <View className="w-28 h-28 bg-primary/20 rounded-full items-center justify-center">
                    <Text className="text-primary text-4xl font-bold">
                      {user.username?.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                )}
                <View className="absolute bottom-0 right-0 w-10 h-10 bg-primary rounded-full items-center justify-center">
                  <Ionicons name="camera" size={20} color="#0A0A0A" />
                </View>
              </View>
            </TouchableOpacity>
            <Text className="text-gray-400 text-sm mt-2">
              Nhấn để thay đổi ảnh
            </Text>
          </View>

          {/* Error */}
          {error && (
            <View className="bg-red-500/10 border border-red-500/30 rounded-2xl p-4 mb-4 flex-row items-center">
              <Ionicons name="alert-circle" size={20} color="#EF4444" />
              <Text className="text-red-400 ml-2 flex-1">{error}</Text>
            </View>
          )}

          {/* Form Fields */}
          <View className="bg-dark-card rounded-3xl p-5 border border-dark-border">
            {/* Username */}
            <View className="mb-5">
              <Text className="text-gray-400 mb-2 text-sm ml-1">
                Tên người dùng
              </Text>
              <View className="flex-row items-center bg-dark-lighter rounded-2xl border border-dark-border px-4">
                <Ionicons name="person-outline" size={20} color={COLORS.gray} />
                <TextInput
                  className="flex-1 text-white py-4 px-3 text-base"
                  placeholder="Nhập tên của bạn"
                  placeholderTextColor="#6B7280"
                  value={formData.username}
                  onChangeText={(text) =>
                    setFormData({ ...formData, username: text })
                  }
                  editable={!loading}
                />
              </View>
            </View>

            {/* Email (readonly) */}
            <View className="mb-5">
              <Text className="text-gray-400 mb-2 text-sm ml-1">Email</Text>
              <View className="flex-row items-center bg-dark-lighter/50 rounded-2xl border border-dark-border px-4">
                <Ionicons name="mail-outline" size={20} color={COLORS.gray} />
                <TextInput
                  className="flex-1 text-gray-500 py-4 px-3 text-base"
                  value={user.email}
                  editable={false}
                />
                <Ionicons name="lock-closed" size={16} color={COLORS.gray} />
              </View>
            </View>

            {/* Phone */}
            <View className="mb-5">
              <Text className="text-gray-400 mb-2 text-sm ml-1">
                Số điện thoại
              </Text>
              <View className="flex-row items-center bg-dark-lighter rounded-2xl border border-dark-border px-4">
                <Ionicons name="call-outline" size={20} color={COLORS.gray} />
                <TextInput
                  className="flex-1 text-white py-4 px-3 text-base"
                  placeholder="Nhập số điện thoại"
                  placeholderTextColor="#6B7280"
                  value={formData.phoneNumber}
                  onChangeText={(text) =>
                    setFormData({ ...formData, phoneNumber: text })
                  }
                  keyboardType="phone-pad"
                  editable={!loading}
                />
              </View>
            </View>

            {/* Address */}
            <View className="mb-5">
              <Text className="text-gray-400 mb-2 text-sm ml-1">Địa chỉ</Text>
              <View className="flex-row items-center bg-dark-lighter rounded-2xl border border-dark-border px-4">
                <Ionicons
                  name="location-outline"
                  size={20}
                  color={COLORS.gray}
                />
                <TextInput
                  className="flex-1 text-white py-4 px-3 text-base"
                  placeholder="Nhập địa chỉ"
                  placeholderTextColor="#6B7280"
                  value={formData.address}
                  onChangeText={(text) =>
                    setFormData({ ...formData, address: text })
                  }
                  editable={!loading}
                />
              </View>
            </View>

            {/* Gender */}
            <View className="mb-5">
              <Text className="text-gray-400 mb-2 text-sm ml-1">Giới tính</Text>
              <View className="flex-row space-x-3">
                {[
                  { value: "MALE", label: "Nam", icon: "male" },
                  { value: "FEMALE", label: "Nữ", icon: "female" },
                  { value: "OTHER", label: "Khác", icon: "male-female" },
                ].map((option) => (
                  <TouchableOpacity
                    key={option.value}
                    onPress={() =>
                      setFormData({ ...formData, gender: option.value })
                    }
                    className={`flex-1 flex-row items-center justify-center py-3 rounded-xl border ${
                      formData.gender === option.value
                        ? "bg-primary/20 border-primary"
                        : "bg-dark-lighter border-dark-border"
                    }`}
                    disabled={loading}
                  >
                    <Ionicons
                      name={option.icon as any}
                      size={18}
                      color={
                        formData.gender === option.value
                          ? COLORS.primary
                          : COLORS.gray
                      }
                    />
                    <Text
                      className={`ml-2 text-sm font-medium ${
                        formData.gender === option.value
                          ? "text-primary"
                          : "text-gray-400"
                      }`}
                    >
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Date of Birth */}
            <View>
              <Text className="text-gray-400 mb-2 text-sm ml-1">Ngày sinh</Text>
              <View className="flex-row items-center bg-dark-lighter rounded-2xl border border-dark-border px-4">
                <Ionicons
                  name="calendar-outline"
                  size={20}
                  color={COLORS.gray}
                />
                <TextInput
                  className="flex-1 text-white py-4 px-3 text-base"
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor="#6B7280"
                  value={formData.dateOfBirth}
                  onChangeText={(text) =>
                    setFormData({ ...formData, dateOfBirth: text })
                  }
                  editable={!loading}
                />
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
