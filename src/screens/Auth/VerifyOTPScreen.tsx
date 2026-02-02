import React, { useState, useRef, useEffect } from "react";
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

interface VerifyOTPScreenProps {
  email: string;
  onVerifySuccess: () => void;
  onBack: () => void;
}

export default function VerifyOTPScreen({
  email,
  onVerifySuccess,
  onBack,
}: VerifyOTPScreenProps) {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);

  // Fix: Sử dụng đúng type cho ref array
  const inputRefs = useRef<Array<TextInput | null>>([]);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [countdown]);

  const handleOtpChange = (value: string, index: number) => {
    if (value.length > 1) {
      value = value.slice(-1);
    }

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    setError(null);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const otpCode = otp.join("");

    if (otpCode.length !== 6) {
      setError("Vui lòng nhập đủ 6 số");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await authService.verify({ email, verificationCode: otpCode });
      Alert.alert(
        "Xác thực thành công!",
        "Tài khoản của bạn đã được kích hoạt. Vui lòng đăng nhập.",
        [{ text: "OK", onPress: onVerifySuccess }],
      );
    } catch (err: any) {
      const message = err.response?.data?.message || "Mã xác thực không đúng";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!canResend) return;

    try {
      setCountdown(60);
      setCanResend(false);
      Alert.alert("Đã gửi lại mã", "Vui lòng kiểm tra email của bạn");
    } catch (err) {
      Alert.alert("Lỗi", "Không thể gửi lại mã");
    }
  };

  // Fix: Hàm set ref đúng cách
  const setInputRef = (ref: TextInput | null, index: number) => {
    inputRefs.current[index] = ref;
  };

  return (
    <SafeAreaView className="flex-1 bg-dark">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <View className="flex-1 px-6 py-8">
          <TouchableOpacity
            onPress={onBack}
            className="flex-row items-center mb-8"
          >
            <Ionicons name="arrow-back" size={24} color={COLORS.primary} />
            <Text className="text-primary ml-2">Quay lại</Text>
          </TouchableOpacity>

          <View className="items-center mb-10">
            <View className="w-20 h-20 bg-primary/20 rounded-full items-center justify-center mb-4">
              <Ionicons
                name="mail-open-outline"
                size={40}
                color={COLORS.primary}
              />
            </View>
            <Text className="text-white text-2xl font-bold mb-2">
              Xác thực Email
            </Text>
            <Text className="text-gray-400 text-center">
              Nhập mã 6 số đã gửi đến
            </Text>
            <Text className="text-primary font-medium">{email}</Text>
          </View>

          <View className="bg-dark-card rounded-3xl p-6 border border-dark-border">
            {error && (
              <View className="bg-red-500/10 border border-red-500/30 rounded-2xl p-4 mb-6 flex-row items-center">
                <Ionicons name="alert-circle" size={20} color="#EF4444" />
                <Text className="text-red-400 ml-2 flex-1">{error}</Text>
              </View>
            )}

            {/* 6 OTP Boxes - Fix ref */}
            <View className="flex-row justify-between mb-6">
              {otp.map((digit, index) => (
                <TextInput
                  key={index}
                  ref={(ref) => setInputRef(ref, index)}
                  className={`w-12 h-14 bg-dark-lighter rounded-xl text-center text-white text-2xl font-bold border ${
                    digit ? "border-primary" : "border-dark-border"
                  }`}
                  value={digit}
                  onChangeText={(value) => handleOtpChange(value, index)}
                  onKeyPress={(e) => handleKeyPress(e, index)}
                  keyboardType="number-pad"
                  maxLength={1}
                  editable={!loading}
                  selectTextOnFocus
                />
              ))}
            </View>

            <TouchableOpacity
              className={`py-4 rounded-2xl flex-row items-center justify-center ${
                loading ? "bg-primary/50" : "bg-primary"
              }`}
              onPress={handleVerify}
              disabled={loading}
            >
              {loading ? (
                <>
                  <ActivityIndicator color="#0A0A0A" size="small" />
                  <Text className="text-dark font-bold text-lg ml-2">
                    Đang xác thực...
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
                    Xác thực
                  </Text>
                </>
              )}
            </TouchableOpacity>

            <View className="flex-row justify-center mt-6">
              <Text className="text-gray-400">Không nhận được mã? </Text>
              {canResend ? (
                <TouchableOpacity onPress={handleResend}>
                  <Text className="text-primary font-bold">Gửi lại</Text>
                </TouchableOpacity>
              ) : (
                <Text className="text-gray-500">Gửi lại sau {countdown}s</Text>
              )}
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
