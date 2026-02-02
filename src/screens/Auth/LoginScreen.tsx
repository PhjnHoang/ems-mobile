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
  Image,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

// Giả lập imports (Bạn giữ nguyên đường dẫn import của bạn nhé)
import { authService } from "../../services/authService";
import { COLORS } from "../../constants"; // COLORS.primary = '#B5A65F'
import type { User } from "../../models/user";

// Lấy kích thước màn hình để căn chỉnh background
const { width, height } = Dimensions.get("window");

interface LoginScreenProps {
  onLoginSuccess: (user: User) => void;
  onForgotPassword?: () => void;
  onRegister?: () => void;
}

export default function LoginScreen({
  onLoginSuccess,
  onForgotPassword,
  onRegister,
}: LoginScreenProps) {
  // --- STATE QUẢN LÝ DỮ LIỆU ---
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // --- STATE QUẢN LÝ UI (FOCUS) ---
  const [isEmailFocused, setIsEmailFocused] = useState(false);
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);

  // --- ANIMATION VALUES ---
  const buttonScale = useSharedValue(1);

  // Hiệu ứng nhún nút khi bấm
  const animatedButtonStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: buttonScale.value }],
    };
  });

  const onPressIn = () => {
    buttonScale.value = withSpring(0.95);
  };

  const onPressOut = () => {
    buttonScale.value = withSpring(1);
  };

  // --- XỬ LÝ LOGIN ---
  const handleLogin = async () => {
    setError(null);

    if (!email.trim()) {
      setError("Vui lòng nhập email");
      return;
    }
    if (!password.trim()) {
      setError("Vui lòng nhập mật khẩu");
      return;
    }

    setLoading(true);
    try {
      // Giả lập delay để test loading UI
      // await new Promise(resolve => setTimeout(resolve, 1500));

      await authService.login({ email: email.trim(), password });
      const user = await authService.fetchCurrentUser();
      onLoginSuccess(user);
    } catch (err: any) {
      const message =
        err.response?.data?.message || err.message || "Đăng nhập thất bại";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-[#0a0a0a]">
      {/* --- BACKGROUND DECORATIONS (Tĩnh) --- */}
      <View className="absolute inset-0 overflow-hidden">
        {/* Top right circle - Gold */}
        <View
          className="absolute -top-[10%] -right-[20%] rounded-full blur-3xl"
          style={{
            width: width * 0.8,
            height: width * 0.8,
            backgroundColor: "rgba(181,166,95,0.08)",
          }}
        />
        {/* Bottom left circle - Darker */}
        <View
          className="absolute -bottom-[10%] -left-[10%] rounded-full blur-3xl"
          style={{
            width: width * 0.7,
            height: width * 0.7,
            backgroundColor: "rgba(181,166,95,0.05)",
          }}
        />
      </View>

      <SafeAreaView className="flex-1">
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          className="flex-1"
        >
          <ScrollView
            contentContainerStyle={{ flexGrow: 1, justifyContent: "center" }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View className="px-6 py-4">
              {/* --- HEADER SECTION (LOGO) - Animation: Fade In Down --- */}
              <Animated.View
                entering={FadeInDown.delay(200).duration(1000).springify()}
                className="items-center mb-8"
              >
                {/* Logo Container mới: Bỏ viền cứng, thêm hiệu ứng kính */}
                <View
                  className="w-24 h-24 rounded-3xl items-center justify-center mb-6 shadow-2xl"
                  style={{
                    backgroundColor: "rgba(30,30,30,0.6)",
                    shadowColor: COLORS.primary,
                    shadowOffset: { width: 0, height: 10 },
                    shadowOpacity: 0.3,
                    shadowRadius: 20,
                    elevation: 10,
                    borderWidth: 1,
                    borderColor: "rgba(181,166,95,0.3)",
                  }}
                >
                  <Image
                    source={require("../../../assets/Logo_EMS.webp")}
                    className="w-14 h-14"
                    resizeMode="contain"
                  />
                </View>

                <Text className="text-white text-3xl font-bold tracking-wider mb-2">
                  Welcome Back!
                </Text>
                <Text className="text-gray-400 text-sm tracking-widest uppercase">
                  Event Management System
                </Text>
              </Animated.View>

              {/* --- FORM SECTION - Animation: Fade In Up --- */}
              <Animated.View
                entering={FadeInUp.delay(400).duration(1000).springify()}
                className="rounded-[32px] p-6"
                style={{
                  backgroundColor: "rgba(255,255,255,0.03)", // Hiệu ứng kính mờ nhẹ
                  borderWidth: 1,
                  borderColor: "rgba(255,255,255,0.1)",
                }}
              >
                {/* Error Message */}
                {error && (
                  <Animated.View
                    entering={FadeInUp}
                    className="rounded-2xl p-3 mb-5 flex-row items-center bg-red-500/10 border border-red-500/20"
                  >
                    <Ionicons name="warning" size={18} color="#EF4444" />
                    <Text className="text-red-400 ml-3 flex-1 text-sm font-medium">
                      {error}
                    </Text>
                  </Animated.View>
                )}

                {/* Email Input */}
                <View className="mb-5 space-y-2">
                  <Text className="text-gray-400 text-xs font-bold ml-1 uppercase tracking-wider">
                    Email Address
                  </Text>
                  <View
                    className={`flex-row items-center rounded-2xl px-4 transition-all duration-300 ${
                      isEmailFocused
                        ? "bg-[#1A1A1A] border-primary"
                        : "bg-[#121212] border-white/10"
                    }`}
                    style={{
                      borderWidth: 1,
                      height: 56,
                      borderColor: isEmailFocused
                        ? COLORS.primary
                        : "rgba(255,255,255,0.1)",
                    }}
                  >
                    <Ionicons
                      name="mail"
                      size={20}
                      color={isEmailFocused ? COLORS.primary : "#6B7280"}
                    />
                    <TextInput
                      className="flex-1 text-white ml-3 text-base"
                      placeholder="name@example.com"
                      placeholderTextColor="#52525b"
                      value={email}
                      onChangeText={(text) => {
                        setEmail(text);
                        setError(null);
                      }}
                      onFocus={() => setIsEmailFocused(true)}
                      onBlur={() => setIsEmailFocused(false)}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      cursorColor={COLORS.primary}
                    />
                  </View>
                </View>

                {/* Password Input */}
                <View className="mb-6 space-y-2">
                  <Text className="text-gray-400 text-xs font-bold ml-1 uppercase tracking-wider">
                    Password
                  </Text>
                  <View
                    className={`flex-row items-center rounded-2xl px-4 transition-all duration-300 ${
                      isPasswordFocused
                        ? "bg-[#1A1A1A] border-primary"
                        : "bg-[#121212] border-white/10"
                    }`}
                    style={{
                      borderWidth: 1,
                      height: 56,
                      borderColor: isPasswordFocused
                        ? COLORS.primary
                        : "rgba(255,255,255,0.1)",
                    }}
                  >
                    <Ionicons
                      name="lock-closed"
                      size={20}
                      color={isPasswordFocused ? COLORS.primary : "#6B7280"}
                    />
                    <TextInput
                      className="flex-1 text-white ml-3 text-base"
                      placeholder="Enter your password"
                      placeholderTextColor="#52525b"
                      value={password}
                      onChangeText={(text) => {
                        setPassword(text);
                        setError(null);
                      }}
                      onFocus={() => setIsPasswordFocused(true)}
                      onBlur={() => setIsPasswordFocused(false)}
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                      cursorColor={COLORS.primary}
                    />
                    <TouchableOpacity
                      onPress={() => setShowPassword(!showPassword)}
                      className="p-2"
                    >
                      <Ionicons
                        name={showPassword ? "eye-off" : "eye"}
                        size={20}
                        color={showPassword ? COLORS.primary : "#6B7280"}
                      />
                    </TouchableOpacity>
                  </View>

                  {/* Forgot Password */}
                  <TouchableOpacity
                    className="self-end mt-2"
                    disabled={loading}
                    onPress={onForgotPassword}
                  >
                    <Text className="text-xs text-primary/80 font-medium">
                      Quên mật khẩu?
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Login Button with Glow Effect */}
                <Animated.View style={[animatedButtonStyle]}>
                  <TouchableOpacity
                    onPress={handleLogin}
                    onPressIn={onPressIn}
                    onPressOut={onPressOut}
                    disabled={loading}
                    activeOpacity={1}
                    className="rounded-2xl overflow-hidden shadow-lg shadow-primary/50"
                  >
                    <LinearGradient
                      colors={
                        loading
                          ? ["#3f3f46", "#27272a"]
                          : ["#B5A65F", "#8c7f45"]
                      }
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      className="py-4 items-center justify-center flex-row"
                    >
                      {loading ? (
                        <ActivityIndicator color="#fff" size="small" />
                      ) : (
                        <>
                          <Text className="text-[#09090b] font-bold text-lg mr-2">
                            Đăng nhập
                          </Text>
                          <Ionicons
                            name="arrow-forward"
                            size={20}
                            color="#09090b"
                          />
                        </>
                      )}
                    </LinearGradient>
                  </TouchableOpacity>
                </Animated.View>

                {/* Divider */}
                <View className="flex-row items-center my-8">
                  <View className="flex-1 h-[1px] bg-zinc-800" />
                  <Text className="text-zinc-600 mx-4 text-xs font-medium uppercase">
                    Hoặc đăng nhập với
                  </Text>
                  <View className="flex-1 h-[1px] bg-zinc-800" />
                </View>

                {/* Social Buttons - Monochrome Style */}
                <View className="flex-row gap-4">
                  <TouchableOpacity className="flex-1 flex-row items-center justify-center py-3.5 rounded-2xl bg-[#18181b] border border-zinc-800 active:bg-zinc-800">
                    <Ionicons name="logo-google" size={20} color="#fff" />
                  </TouchableOpacity>

                  <TouchableOpacity className="flex-1 flex-row items-center justify-center py-3.5 rounded-2xl bg-[#18181b] border border-zinc-800 active:bg-zinc-800">
                    <Ionicons name="logo-facebook" size={20} color="#fff" />
                  </TouchableOpacity>
                </View>
              </Animated.View>

              {/* Footer Section */}
              <Animated.View
                entering={FadeInUp.delay(600).duration(1000)}
                className="flex-row justify-center mt-8"
              >
                <Text className="text-gray-500">Chưa có tài khoản? </Text>
                <TouchableOpacity onPress={onRegister}>
                  <Text className="text-primary font-bold ml-1">
                    Đăng ký ngay
                  </Text>
                </TouchableOpacity>
              </Animated.View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
