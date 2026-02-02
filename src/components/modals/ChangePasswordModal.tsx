import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { authService } from "../../services/authService";
import { COLORS } from "../../constants";

interface ChangePasswordModalProps {
  visible: boolean;
  onClose: () => void;
}

export default function ChangePasswordModal({ visible, onClose }: ChangePasswordModalProps) {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);

  const resetForm = () => {
    setOldPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setError(null);
    setShowOld(false);
    setShowNew(false);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = async () => {
    setError(null);

    if (!oldPassword.trim()) {
      setError("Vui lòng nhập mật khẩu hiện tại");
      return;
    }
    if (!newPassword.trim()) {
      setError("Vui lòng nhập mật khẩu mới");
      return;
    }
    if (newPassword.length < 6) {
      setError("Mật khẩu mới phải có ít nhất 6 ký tự");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Xác nhận mật khẩu không khớp");
      return;
    }
    if (oldPassword === newPassword) {
      setError("Mật khẩu mới phải khác mật khẩu cũ");
      return;
    }

    setLoading(true);

    try {
      await authService.changePassword({ oldPassword, newPassword });
      Alert.alert("Thành công", "Đổi mật khẩu thành công!", [
        { text: "OK", onPress: handleClose },
      ]);
    } catch (err: any) {
      const message = err.response?.data?.message || "Đổi mật khẩu thất bại";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <View className="flex-1 bg-black/90 justify-end">
          <View className="bg-dark-card rounded-t-3xl border-t border-dark-border">
            {/* Header */}
            <View className="flex-row items-center justify-between p-5 border-b border-dark-border">
              <Text className="text-white text-xl font-bold">Đổi mật khẩu</Text>
              <TouchableOpacity onPress={handleClose}>
                <Ionicons name="close" size={28} color={COLORS.gray} />
              </TouchableOpacity>
            </View>

            {/* Content */}
            <View className="p-5">
              {error && (
                <View className="bg-red-500/10 border border-red-500/30 rounded-2xl p-4 mb-4 flex-row items-center">
                  <Ionicons name="alert-circle" size={20} color="#EF4444" />
                  <Text className="text-red-400 ml-2 flex-1">{error}</Text>
                </View>
              )}

              {/* Old Password */}
              <View className="mb-4">
                <Text className="text-gray-400 mb-2 text-sm ml-1">Mật khẩu hiện tại</Text>
                <View className="flex-row items-center bg-dark-lighter rounded-2xl border border-dark-border px-4">
                  <Ionicons name="lock-closed-outline" size={20} color={COLORS.gray} />
                  <TextInput
                    className="flex-1 text-white py-4 px-3 text-base"
                    placeholder="Nhập mật khẩu hiện tại"
                    placeholderTextColor="#6B7280"
                    value={oldPassword}
                    onChangeText={setOldPassword}
                    secureTextEntry={!showOld}
                    editable={!loading}
                  />
                  <TouchableOpacity onPress={() => setShowOld(!showOld)}>
                    <Ionicons
                      name={showOld ? "eye-off-outline" : "eye-outline"}
                      size={22}
                      color={COLORS.gray}
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {/* New Password */}
              <View className="mb-4">
                <Text className="text-gray-400 mb-2 text-sm ml-1">Mật khẩu mới</Text>
                <View className="flex-row items-center bg-dark-lighter rounded-2xl border border-dark-border px-4">
                  <Ionicons name="lock-closed-outline" size={20} color={COLORS.gray} />
                  <TextInput
                    className="flex-1 text-white py-4 px-3 text-base"
                    placeholder="Nhập mật khẩu mới"
                    placeholderTextColor="#6B7280"
                    value={newPassword}
                    onChangeText={setNewPassword}
                    secureTextEntry={!showNew}
                    editable={!loading}
                  />
                  <TouchableOpacity onPress={() => setShowNew(!showNew)}>
                    <Ionicons
                      name={showNew ? "eye-off-outline" : "eye-outline"}
                      size={22}
                      color={COLORS.gray}
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Confirm Password */}
              <View className="mb-6">
                <Text className="text-gray-400 mb-2 text-sm ml-1">Xác nhận mật khẩu mới</Text>
                <View className="flex-row items-center bg-dark-lighter rounded-2xl border border-dark-border px-4">
                  <Ionicons name="lock-closed-outline" size={20} color={COLORS.gray} />
                  <TextInput
                    className="flex-1 text-white py-4 px-3 text-base"
                    placeholder="Nhập lại mật khẩu mới"
                    placeholderTextColor="#6B7280"
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry={!showNew}
                    editable={!loading}
                  />
                </View>
              </View>

              {/* Submit Button */}
              <TouchableOpacity
                className={`py-4 rounded-2xl flex-row items-center justify-center ${
                  loading ? "bg-primary/50" : "bg-primary"
                }`}
                onPress={handleSubmit}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <ActivityIndicator color="#0A0A0A" size="small" />
                    <Text className="text-dark font-bold text-lg ml-2">Đang xử lý...</Text>
                  </>
                ) : (
                  <>
                    <Ionicons name="checkmark-circle-outline" size={22} color="#0A0A0A" />
                    <Text className="text-dark font-bold text-lg ml-2">Đổi mật khẩu</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}