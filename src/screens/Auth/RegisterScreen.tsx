import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { authService } from "../../services/authService";
import { COLORS } from "../../constants";

interface RegisterScreenProps {
  onRegisterSuccess: (email: string) => void;
  onBackToLogin: () => void;
}

export default function RegisterScreen({
  onRegisterSuccess,
  onBackToLogin,
}: RegisterScreenProps) {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRegister = async () => {
    setError(null);

    if (!username.trim()) {
      setError("Vui lòng nhập tên người dùng");
      return;
    }
    if (!email.trim()) {
      setError("Vui lòng nhập email");
      return;
    }
    if (!password.trim()) {
      setError("Vui lòng nhập mật khẩu");
      return;
    }
    if (password !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp");
      return;
    }
    if (password.length < 6) {
      setError("Mật khẩu phải có ít nhất 6 ký tự");
      return;
    }

    setLoading(true);
    try {
      await authService.register({ username, email, password });
      Alert.alert(
        "Đăng ký thành công!",
        "Vui lòng kiểm tra email để lấy mã xác thực.",
        [{ text: "OK", onPress: () => onRegisterSuccess(email) }],
      );
    } catch (err: any) {
      const message = err.response?.data?.message || "Đăng ký thất bại";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-dark">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="flex-1 justify-center px-6 py-8">
            {/* Back Button */}
            <TouchableOpacity
              onPress={onBackToLogin}
              className="flex-row items-center mb-6"
            >
              <Ionicons name="arrow-back" size={24} color={COLORS.primary} />
              <Text className="text-primary ml-2">Quay lại đăng nhập</Text>
            </TouchableOpacity>

            {/* Header */}
            <View className="mb-8">
              <Text className="text-white text-3xl font-bold mb-2">
                Tạo tài khoản
              </Text>
              <Text className="text-gray-400 text-base">
                Đăng ký để tham gia các sự kiện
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

              {/* Username */}
              <View className="mb-4">
                <Text className="text-gray-400 mb-2 text-sm font-medium ml-1">
                  Tên người dùng
                </Text>
                <View className="flex-row items-center bg-dark-lighter rounded-2xl border border-dark-border px-4">
                  <Ionicons
                    name="person-outline"
                    size={20}
                    color={COLORS.gray}
                  />
                  <TextInput
                    className="flex-1 text-white py-4 px-3 text-base"
                    placeholder="Nhập tên của bạn"
                    placeholderTextColor="#6B7280"
                    value={username}
                    onChangeText={setUsername}
                    editable={!loading}
                  />
                </View>
              </View>

              {/* Email */}
              <View className="mb-4">
                <Text className="text-gray-400 mb-2 text-sm font-medium ml-1">
                  Email
                </Text>
                <View className="flex-row items-center bg-dark-lighter rounded-2xl border border-dark-border px-4">
                  <Ionicons name="mail-outline" size={20} color={COLORS.gray} />
                  <TextInput
                    className="flex-1 text-white py-4 px-3 text-base"
                    placeholder="Nhập email"
                    placeholderTextColor="#6B7280"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    editable={!loading}
                  />
                </View>
              </View>

              {/* Password */}
              <View className="mb-4">
                <Text className="text-gray-400 mb-2 text-sm font-medium ml-1">
                  Mật khẩu
                </Text>
                <View className="flex-row items-center bg-dark-lighter rounded-2xl border border-dark-border px-4">
                  <Ionicons
                    name="lock-closed-outline"
                    size={20}
                    color={COLORS.gray}
                  />
                  <TextInput
                    className="flex-1 text-white py-4 px-3 text-base"
                    placeholder="Nhập mật khẩu"
                    placeholderTextColor="#6B7280"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    editable={!loading}
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                  >
                    <Ionicons
                      name={showPassword ? "eye-off-outline" : "eye-outline"}
                      size={22}
                      color={COLORS.gray}
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Confirm Password */}
              <View className="mb-6">
                <Text className="text-gray-400 mb-2 text-sm font-medium ml-1">
                  Xác nhận mật khẩu
                </Text>
                <View className="flex-row items-center bg-dark-lighter rounded-2xl border border-dark-border px-4">
                  <Ionicons
                    name="lock-closed-outline"
                    size={20}
                    color={COLORS.gray}
                  />
                  <TextInput
                    className="flex-1 text-white py-4 px-3 text-base"
                    placeholder="Nhập lại mật khẩu"
                    placeholderTextColor="#6B7280"
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry={!showPassword}
                    editable={!loading}
                  />
                </View>
              </View>

              {/* Register Button */}
              <TouchableOpacity
                className={`py-4 rounded-2xl flex-row items-center justify-center ${loading ? "bg-primary/50" : "bg-primary"}`}
                onPress={handleRegister}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <ActivityIndicator color="#0A0A0A" size="small" />
                    <Text className="text-dark font-bold text-lg ml-2">
                      Đang đăng ký...
                    </Text>
                  </>
                ) : (
                  <>
                    <Ionicons
                      name="person-add-outline"
                      size={22}
                      color="#0A0A0A"
                    />
                    <Text className="text-dark font-bold text-lg ml-2">
                      Đăng ký
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
