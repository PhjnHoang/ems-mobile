import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { authService } from "../../../services/authService";
import ChangePasswordModal from "../../../components/modals/ChangePasswordModal";
import type { User } from "../../../models/user";
import type { RootStackParamList } from "../../../navigation/AppNavigator";
import { COLORS } from "../../../constants";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

interface ProfileScreenProps {
  user: User;
  onLogout: () => void;
  onUserUpdate?: (user: User) => void;
}

export default function ProfileScreen({
  user,
  onLogout,
  onUserUpdate,
}: ProfileScreenProps) {
  const navigation = useNavigation<NavigationProp>();
  const [showChangePassword, setShowChangePassword] = useState(false);

  const handleLogout = () => {
    Alert.alert("Đăng xuất", "Bạn có chắc chắn muốn đăng xuất?", [
      { text: "Hủy", style: "cancel" },
      {
        text: "Đăng xuất",
        style: "destructive",
        onPress: async () => {
          await authService.logout();
          onLogout();
        },
      },
    ]);
  };

  const menuItems = [
    {
      icon: "person-outline",
      label: "Chỉnh sửa hồ sơ",
      color: COLORS.primary,
      action: "edit",
    },
    {
      icon: "ticket-outline",
      label: "Vé của tôi",
      color: "#60A5FA",
      action: "tickets",
    },
    {
      icon: "heart-outline",
      label: "Sự kiện yêu thích",
      color: "#F472B6",
      action: "favorites",
    },
    {
      icon: "lock-closed-outline",
      label: "Đổi mật khẩu",
      color: "#FBBF24",
      action: "password",
    },
    {
      icon: "notifications-outline",
      label: "Thông báo",
      color: "#34D399",
      action: "notifications",
    },
    {
      icon: "settings-outline",
      label: "Cài đặt",
      color: "#9CA3AF",
      action: "settings",
    },
    {
      icon: "help-circle-outline",
      label: "Trợ giúp",
      color: "#818CF8",
      action: "help",
    },
  ];

  const handleMenuPress = (action: string) => {
    switch (action) {
      case "edit":
        navigation.navigate("EditProfile");
        break;
      case "password":
        setShowChangePassword(true);
        break;
      default:
        Alert.alert("Thông báo", "Tính năng đang phát triển");
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-dark" edges={["top"]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="px-5 pt-4 pb-6">
          <Text className="text-white text-2xl font-bold">👤 Hồ sơ</Text>
        </View>

        {/* Profile Card */}
        <View className="mx-5 bg-dark-card rounded-3xl border border-dark-border p-6 mb-6">
          <View className="items-center">
            <View className="w-24 h-24 bg-primary/20 rounded-full items-center justify-center mb-4 border-2 border-primary/50">
              {user.avatarUrl ? (
                <Image
                  source={{ uri: user.avatarUrl }}
                  className="w-24 h-24 rounded-full"
                />
              ) : (
                <Text className="text-primary text-4xl font-bold">
                  {user.username?.charAt(0).toUpperCase() || "U"}
                </Text>
              )}
            </View>

            <Text className="text-white text-xl font-bold mb-1">
              {user.username || "Người dùng"}
            </Text>
            <Text className="text-gray-400 text-sm mb-4">{user.email}</Text>

            <View className="bg-primary/20 px-4 py-2 rounded-full">
              <Text className="text-primary text-sm font-medium">
                {user.role === "SADMIN"
                  ? "👑 Super Admin"
                  : user.role === "ORGANIZER"
                    ? "🏢 Organizer"
                    : "👤 User"}
              </Text>
            </View>
          </View>

          <View className="flex-row justify-around mt-6 pt-6 border-t border-dark-border">
            {[
              { label: "Sự kiện", value: "0" },
              { label: "Đã tham gia", value: "0" },
              { label: "Yêu thích", value: "0" },
            ].map((stat, index) => (
              <View key={index} className="items-center">
                <Text className="text-primary text-xl font-bold">
                  {stat.value}
                </Text>
                <Text className="text-gray-500 text-xs">{stat.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Menu Items */}
        <View className="mx-5 bg-dark-card rounded-3xl border border-dark-border overflow-hidden mb-6">
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => handleMenuPress(item.action)}
              className={`flex-row items-center px-5 py-4 ${
                index < menuItems.length - 1
                  ? "border-b border-dark-border"
                  : ""
              }`}
              activeOpacity={0.7}
            >
              <View
                className="w-10 h-10 rounded-xl items-center justify-center mr-4"
                style={{ backgroundColor: `${item.color}20` }}
              >
                <Ionicons
                  name={item.icon as any}
                  size={20}
                  color={item.color}
                />
              </View>
              <Text className="text-white flex-1 text-base">{item.label}</Text>
              <Ionicons name="chevron-forward" size={20} color={COLORS.gray} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Logout Button */}
        <TouchableOpacity
          className="mx-5 bg-red-500/10 border border-red-500/30 rounded-2xl py-4 flex-row items-center justify-center mb-8"
          onPress={handleLogout}
          activeOpacity={0.8}
        >
          <Ionicons name="log-out-outline" size={22} color="#EF4444" />
          <Text className="text-red-400 font-bold text-base ml-2">
            Đăng xuất
          </Text>
        </TouchableOpacity>

        <Text className="text-gray-600 text-center text-xs mb-8">
          EMS Mobile v1.0.0
        </Text>
      </ScrollView>

      {/* Change Password Modal */}
      <ChangePasswordModal
        visible={showChangePassword}
        onClose={() => setShowChangePassword(false)}
      />
    </SafeAreaView>
  );
}
