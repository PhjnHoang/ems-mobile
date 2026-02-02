import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  RefreshControl,
  Modal,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { momentService } from "../../../services/momentService";
import type { Moment } from "../../../models/moment";
import type { User } from "../../../models/user";
import { COLORS } from "../../../constants";

interface MomentsScreenProps {
  eventId: number;
  eventName: string;
  user: User;
  onBack: () => void;
}

export default function MomentsScreen({
  eventId,
  eventName,
  user,
  onBack,
}: MomentsScreenProps) {
  const [moments, setMoments] = useState<Moment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Create moment state
  const [caption, setCaption] = useState("");
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const fetchMoments = async () => {
    try {
      const data = await momentService.getMoments(eventId);
      setMoments(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching moments:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchMoments();
  }, [eventId]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchMoments();
  }, []);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Cần quyền truy cập Camera");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
    }
  };

  const handleCreateMoment = async () => {
    if (!imageUri && !caption.trim()) {
      Alert.alert("Thông báo", "Vui lòng thêm ảnh hoặc nội dung");
      return;
    }

    setUploading(true);

    try {
      let imageUrl = "";

      if (imageUri) {
        const uploadResult: any = await momentService.uploadImage(imageUri);
        imageUrl = uploadResult.url || uploadResult.secure_url || uploadResult;
      }

      await momentService.createMoment(eventId, {
        caption: caption.trim(),
        imageUrl,
      });

      setCaption("");
      setImageUri(null);
      setShowCreateModal(false);
      fetchMoments();

      Alert.alert("Thành công", "Đã đăng khoảnh khắc của bạn! 🎉");
    } catch (err: any) {
      const message = err.response?.data?.message || "Đăng thất bại";
      Alert.alert("Lỗi", message);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteMoment = (momentId: number) => {
    Alert.alert("Xóa khoảnh khắc", "Bạn có chắc muốn xóa?", [
      { text: "Hủy", style: "cancel" },
      {
        text: "Xóa",
        style: "destructive",
        onPress: async () => {
          try {
            await momentService.deleteMoment(eventId, momentId);
            setMoments((prev) => prev.filter((m) => m.id !== momentId));
          } catch (error) {
            Alert.alert("Lỗi", "Không thể xóa");
          }
        },
      },
    ]);
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return "Vừa xong";
    if (minutes < 60) return `${minutes} phút trước`;
    if (hours < 24) return `${hours} giờ trước`;
    if (days < 7) return `${days} ngày trước`;
    return date.toLocaleDateString("vi-VN");
  };

  const renderMoment = ({ item }: { item: Moment }) => {
    const isOwner = item.userId === user.id;

    return (
      <View className="bg-dark-card rounded-2xl border border-dark-border mb-4 overflow-hidden">
        {/* Header */}
        <View className="flex-row items-center p-4">
          <View className="w-10 h-10 bg-primary/20 rounded-full items-center justify-center">
            {item.userAvatar ? (
              <Image
                source={{ uri: item.userAvatar }}
                className="w-10 h-10 rounded-full"
              />
            ) : (
              <Text className="text-primary font-bold">
                {item.username?.charAt(0).toUpperCase()}
              </Text>
            )}
          </View>
          <View className="ml-3 flex-1">
            <Text className="text-white font-medium">{item.username}</Text>
            <Text className="text-gray-500 text-xs">
              {formatTime(item.postedAt)}
            </Text>
          </View>
          {isOwner && (
            <TouchableOpacity onPress={() => handleDeleteMoment(item.id)}>
              <Ionicons name="trash-outline" size={20} color="#EF4444" />
            </TouchableOpacity>
          )}
        </View>

        {/* Image */}
        {item.imageUrl && (
          <Image
            source={{ uri: item.imageUrl }}
            className="w-full h-72"
            resizeMode="cover"
          />
        )}

        {/* Caption */}
        {item.caption && (
          <View className="p-4">
            <Text className="text-gray-300 leading-5">{item.caption}</Text>
          </View>
        )}
      </View>
    );
  };

  // Create Modal
  const CreateModal = () => (
    <Modal visible={showCreateModal} animationType="slide" transparent>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <View className="flex-1 bg-black/90 justify-end">
          <View className="bg-dark-card rounded-t-3xl border-t border-dark-border max-h-[90%]">
            {/* Header */}
            <View className="flex-row items-center justify-between p-5 border-b border-dark-border">
              <TouchableOpacity
                onPress={() => {
                  setShowCreateModal(false);
                  setCaption("");
                  setImageUri(null);
                }}
              >
                <Text className="text-gray-400">Hủy</Text>
              </TouchableOpacity>
              <Text className="text-white text-lg font-bold">
                Đăng khoảnh khắc
              </Text>
              <TouchableOpacity
                onPress={handleCreateMoment}
                disabled={uploading}
              >
                {uploading ? (
                  <ActivityIndicator size="small" color={COLORS.primary} />
                ) : (
                  <Text className="text-primary font-bold">Đăng</Text>
                )}
              </TouchableOpacity>
            </View>

            {/* Content */}
            <View className="p-5">
              {/* User Info */}
              <View className="flex-row items-center mb-4">
                <View className="w-12 h-12 bg-primary/20 rounded-full items-center justify-center">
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
                </View>
                <View className="ml-3">
                  <Text className="text-white font-medium">
                    {user.username}
                  </Text>
                  <Text className="text-gray-500 text-xs">
                    Đang đăng vào {eventName}
                  </Text>
                </View>
              </View>

              {/* Caption Input */}
              <TextInput
                className="text-white text-base mb-4 min-h-[80px]"
                placeholder="Chia sẻ khoảnh khắc của bạn..."
                placeholderTextColor="#6B7280"
                value={caption}
                onChangeText={setCaption}
                multiline
                textAlignVertical="top"
                editable={!uploading}
              />

              {/* Image Preview */}
              {imageUri && (
                <View className="relative mb-4">
                  <Image
                    source={{ uri: imageUri }}
                    className="w-full h-64 rounded-2xl"
                    resizeMode="cover"
                  />
                  <TouchableOpacity
                    onPress={() => setImageUri(null)}
                    className="absolute top-2 right-2 w-8 h-8 bg-black/60 rounded-full items-center justify-center"
                  >
                    <Ionicons name="close" size={20} color="white" />
                  </TouchableOpacity>
                </View>
              )}

              {/* Image Buttons */}
              <View className="flex-row space-x-3">
                <TouchableOpacity
                  onPress={pickImage}
                  disabled={uploading}
                  className="flex-1 flex-row items-center justify-center bg-dark-lighter py-3 rounded-xl border border-dark-border"
                >
                  <Ionicons
                    name="image-outline"
                    size={22}
                    color={COLORS.primary}
                  />
                  <Text className="text-primary ml-2">Thư viện</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={takePhoto}
                  disabled={uploading}
                  className="flex-1 flex-row items-center justify-center bg-dark-lighter py-3 rounded-xl border border-dark-border"
                >
                  <Ionicons
                    name="camera-outline"
                    size={22}
                    color={COLORS.primary}
                  />
                  <Text className="text-primary ml-2">Chụp ảnh</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );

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
      {/* Header */}
      <View className="flex-row items-center px-5 py-4 border-b border-dark-border">
        <TouchableOpacity onPress={onBack}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <View className="ml-4 flex-1">
          <Text className="text-white text-lg font-bold">Khoảnh khắc</Text>
          <Text className="text-gray-500 text-xs" numberOfLines={1}>
            {eventName}
          </Text>
        </View>
      </View>

      {/* Moments List */}
      <FlatList
        data={moments}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.primary}
            colors={[COLORS.primary]}
          />
        }
        renderItem={renderMoment}
        ListEmptyComponent={
          <View className="items-center py-20">
            <Ionicons name="camera-outline" size={64} color={COLORS.gray} />
            <Text className="text-gray-500 text-lg mt-4">
              Chưa có khoảnh khắc nào
            </Text>
            <Text className="text-gray-600 text-sm mt-2">
              Hãy là người đầu tiên chia sẻ!
            </Text>
          </View>
        }
      />

      {/* Create Button */}
      <TouchableOpacity
        onPress={() => setShowCreateModal(true)}
        className="absolute bottom-6 right-6 w-14 h-14 bg-primary rounded-full items-center justify-center shadow-lg"
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={32} color="#0A0A0A" />
      </TouchableOpacity>

      <CreateModal />
    </SafeAreaView>
  );
}
