import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { authService } from "../../services/authService";
import { COLORS } from "../../constants";

interface ForgotPasswordScreenProps {
  onBack: () => void;
  onSuccess: () => void;
}

export default function ForgotPasswordScreen({
  onBack,
  onSuccess,
}: ForgotPasswordScreenProps) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = async () => {
    if (!email.trim()) {
      setError("Vui lòng nhập email");
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Email không hợp lệ");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await authService.forgotPassword(email.trim());
      setSent(true);
    } catch (err: any) {
      const message =
        err.response?.data?.message || "Không thể gửi email khôi phục";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <SafeAreaView className="flex-1 bg-dark">
        <View className="flex-1 px-6 py-8 justify-center">
          <View className="items-center">
            <View className="w-24 h-24 bg-green-500/20 rounded-full items-center justify-center mb-6">
              <Ionicons name="checkmark-circle" size={60} color="#22C55E" />
            </View>
            <Text className="text-white text-2xl font-bold mb-4 text-center">
              Email đã được gửi!
            </Text>
            <Text className="text-gray-400 text-center mb-8">
              Vui lòng kiểm tra hộp thư của bạn tại{"\n"}
              <Text className="text-primary">{email}</Text>
              {"\n"}và làm theo hướng dẫn để đặt lại mật khẩu.
            </Text>

            <TouchableOpacity
              className="bg-primary px-8 py-4 rounded-2xl w-full"
              onPress={onSuccess}
            >
              <Text className="text-dark font-bold text-lg text-center">
                Quay lại đăng nhập
              </Text>
            </TouchableOpacity>

            <TouchableOpacity className="mt-4" onPress={() => setSent(false)}>
              <Text className="text-gray-400">Gửi lại email</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-dark">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <View className="flex-1 px-6 py-8">
          {/* Back Button */}
          <TouchableOpacity
            onPress={onBack}
            className="flex-row items-center mb-8"
          >
            <Ionicons name="arrow-back" size={24} color={COLORS.primary} />
            <Text className="text-primary ml-2">Quay lại</Text>
          </TouchableOpacity>

          {/* Header */}
          <View className="items-center mb-10">
            <View className="w-20 h-20 bg-primary/20 rounded-full items-center justify-center mb-4">
              <Ionicons name="key-outline" size={40} color={COLORS.primary} />
            </View>
            <Text className="text-white text-2xl font-bold mb-2">
              Quên mật khẩu?
            </Text>
            <Text className="text-gray-400 text-center">
              Nhập email của bạn để nhận liên kết{"\n"}đặt lại mật khẩu
            </Text>
          </View>

          {/* Form */}
          <View className="bg-dark-card rounded-3xl p-6 border border-dark-border">
            {error && (
              <View className="bg-red-500/10 border border-red-500/30 rounded-2xl p-4 mb-6 flex-row items-center">
                <Ionicons name="alert-circle" size={20} color="#EF4444" />
                <Text className="text-red-400 ml-2 flex-1">{error}</Text>
              </View>
            )}

            {/* Email Input */}
            <View className="mb-6">
              <Text className="text-gray-400 mb-2 text-sm font-medium ml-1">
                Email
              </Text>
              <View className="flex-row items-center bg-dark-lighter rounded-2xl border border-dark-border px-4">
                <Ionicons name="mail-outline" size={20} color={COLORS.gray} />
                <TextInput
                  className="flex-1 text-white py-4 px-3 text-base"
                  placeholder="Nhập email của bạn"
                  placeholderTextColor="#6B7280"
                  value={email}
                  onChangeText={(text) => {
                    setEmail(text);
                    setError(null);
                  }}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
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
                  <Text className="text-dark font-bold text-lg ml-2">
                    Đang gửi...
                  </Text>
                </>
              ) : (
                <>
                  <Ionicons name="send-outline" size={22} color="#0A0A0A" />
                  <Text className="text-dark font-bold text-lg ml-2">
                    Gửi email
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
