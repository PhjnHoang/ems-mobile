import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Vibration,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CameraView, useCameraPermissions } from "expo-camera";
import { Ionicons } from "@expo/vector-icons";
import { eventService } from "../../services/eventService";
import { COLORS } from "../../constants";

interface QRScannerScreenProps {
  onClose: () => void;
}

export default function QRScannerScreen({ onClose }: QRScannerScreenProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    success: boolean;
    message: string;
    data?: any;
  } | null>(null);

  if (!permission) {
    return (
      <SafeAreaView className="flex-1 bg-dark justify-center items-center">
        <ActivityIndicator size="large" color={COLORS.primary} />
      </SafeAreaView>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView className="flex-1 bg-dark justify-center items-center px-6">
        <Ionicons name="camera-outline" size={64} color={COLORS.gray} />
        <Text className="text-white text-lg mt-4 text-center">
          Cần quyền truy cập Camera để quét QR
        </Text>
        <TouchableOpacity
          onPress={requestPermission}
          className="bg-primary px-6 py-3 rounded-xl mt-6"
        >
          <Text className="text-dark font-bold">Cấp quyền Camera</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onClose} className="mt-4">
          <Text className="text-gray-400">Đóng</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const handleBarCodeScanned = async ({ data }: { data: string }) => {
    if (scanned || loading) return;

    setScanned(true);
    setLoading(true);
    Vibration.vibrate(100);

    try {
      // Gọi API check-in với ticket code
      const response = await eventService.checkInTicket(data);

      setResult({
        success: true,
        message: "Check-in thành công!",
        data: response,
      });
    } catch (err: any) {
      const message = err.response?.data?.message || "Check-in thất bại";
      setResult({
        success: false,
        message,
      });
    } finally {
      setLoading(false);
    }
  };

  const resetScanner = () => {
    setScanned(false);
    setResult(null);
  };

  return (
    <SafeAreaView className="flex-1 bg-dark">
      {/* Header */}
      <View className="flex-row items-center justify-between px-5 py-4">
        <TouchableOpacity onPress={onClose}>
          <Ionicons name="close" size={28} color="white" />
        </TouchableOpacity>
        <Text className="text-white text-lg font-bold">Quét QR Check-in</Text>
        <View style={{ width: 28 }} />
      </View>

      {/* Camera View */}
      <View className="flex-1 relative">
        <CameraView
          style={{ flex: 1 }}
          facing="back"
          barcodeScannerSettings={{
            barcodeTypes: ["qr"],
          }}
          onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
        />

        {/* Overlay */}
        <View className="absolute inset-0 items-center justify-center">
          {/* Scanner Frame */}
          <View className="w-64 h-64 relative">
            {/* Corners */}
            <View className="absolute top-0 left-0 w-12 h-12 border-t-4 border-l-4 border-primary rounded-tl-lg" />
            <View className="absolute top-0 right-0 w-12 h-12 border-t-4 border-r-4 border-primary rounded-tr-lg" />
            <View className="absolute bottom-0 left-0 w-12 h-12 border-b-4 border-l-4 border-primary rounded-bl-lg" />
            <View className="absolute bottom-0 right-0 w-12 h-12 border-b-4 border-r-4 border-primary rounded-br-lg" />
          </View>

          <Text className="text-white mt-6 text-center">
            Đưa mã QR vào khung hình
          </Text>
        </View>

        {/* Loading Overlay */}
        {loading && (
          <View className="absolute inset-0 bg-black/70 items-center justify-center">
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text className="text-white mt-4">Đang xử lý...</Text>
          </View>
        )}

        {/* Result Overlay */}
        {result && (
          <View className="absolute inset-0 bg-black/90 items-center justify-center px-6">
            <View
              className={`w-24 h-24 rounded-full items-center justify-center mb-6 ${
                result.success ? "bg-green-500/20" : "bg-red-500/20"
              }`}
            >
              <Ionicons
                name={result.success ? "checkmark-circle" : "close-circle"}
                size={64}
                color={result.success ? "#22C55E" : "#EF4444"}
              />
            </View>

            <Text
              className={`text-2xl font-bold mb-2 ${
                result.success ? "text-green-400" : "text-red-400"
              }`}
            >
              {result.success ? "Thành công!" : "Thất bại!"}
            </Text>

            <Text className="text-gray-400 text-center mb-6">
              {result.message}
            </Text>

            {result.data && (
              <View className="bg-dark-card rounded-2xl p-4 w-full mb-6 border border-dark-border">
                <Text className="text-white font-medium">
                  {result.data.userName || result.data.username}
                </Text>
                <Text className="text-gray-400 text-sm">
                  {result.data.eventName}
                </Text>
                <Text className="text-primary text-sm mt-1">
                  Mã vé: {result.data.ticketCode}
                </Text>
              </View>
            )}

            <TouchableOpacity
              onPress={resetScanner}
              className="bg-primary px-8 py-4 rounded-2xl"
            >
              <Text className="text-dark font-bold text-lg">Quét tiếp</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}
