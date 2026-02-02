import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
  Image,
  Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import QRCode from "react-native-qrcode-svg";
import { eventService } from "../../../services/eventService";
import type { Registration } from "../../../models/registration";
import { COLORS } from "../../../constants";

export default function MyTicketsScreen() {
  const [tickets, setTickets] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<Registration | null>(null);
  const [showQRModal, setShowQRModal] = useState(false);

  const fetchTickets = async () => {
    try {
      const data = await eventService.getMyRegistrations();
      setTickets(data);
    } catch (error) {
      console.error("Error fetching tickets:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchTickets();
  }, []);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return {
      day: date.getDate().toString().padStart(2, "0"),
      month: date.toLocaleString("vi-VN", { month: "short" }).toUpperCase(),
      year: date.getFullYear(),
      time: date.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }),
      full: date.toLocaleDateString("vi-VN", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
    };
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "APPROVED":
      case "CONFIRMED":
        return { bg: "bg-green-500/20", text: "text-green-400", label: "Đã duyệt" };
      case "CHECKED_IN":
        return { bg: "bg-blue-500/20", text: "text-blue-400", label: "Đã check-in" };
      case "PENDING":
        return { bg: "bg-yellow-500/20", text: "text-yellow-400", label: "Chờ duyệt" };
      case "CANCELLED":
        return { bg: "bg-red-500/20", text: "text-red-400", label: "Đã hủy" };
      default:
        return { bg: "bg-gray-500/20", text: "text-gray-400", label: status };
    }
  };

  const canShowQR = (ticket: Registration) => {
    const isApproved = ticket.status === "APPROVED" || ticket.status === "CONFIRMED" || ticket.status === "CHECKED_IN";
    const isExpired = new Date() > new Date(ticket.eventEndDate);
    return isApproved && !isExpired;
  };

  const renderTicket = ({ item }: { item: Registration }) => {
    const dateInfo = formatDate(item.eventStartDate);
    const statusInfo = getStatusColor(item.status);

    return (
      <TouchableOpacity
        className="bg-dark-card rounded-3xl overflow-hidden border border-dark-border mb-4"
        activeOpacity={0.9}
        onPress={() => {
          if (canShowQR(item)) {
            setSelectedTicket(item);
            setShowQRModal(true);
          }
        }}
      >
        {/* Header with Banner */}
        <View className="relative h-28">
          {item.eventBanner ? (
            <Image
              source={{ uri: item.eventBanner }}
              className="w-full h-full"
              resizeMode="cover"
            />
          ) : (
            <View className="w-full h-full bg-dark-lighter items-center justify-center">
              <Ionicons name="ticket" size={40} color={COLORS.primary} />
            </View>
          )}
          <View className="absolute inset-0 bg-gradient-to-t from-dark-card to-transparent" />

          {/* Status Badge */}
          <View className={`absolute top-3 right-3 ${statusInfo.bg} px-3 py-1 rounded-full`}>
            <Text className={`${statusInfo.text} text-xs font-bold`}>{statusInfo.label}</Text>
          </View>

          {/* Date Badge */}
          <View className="absolute top-3 left-3 bg-black/60 backdrop-blur-md rounded-lg px-3 py-2 items-center">
            <Text className="text-white text-lg font-bold leading-none">{dateInfo.day}</Text>
            <Text className="text-primary text-xs font-medium">{dateInfo.month}</Text>
          </View>
        </View>

        {/* Content */}
        <View className="p-4">
          <Text className="text-white text-lg font-bold mb-2" numberOfLines={2}>
            {item.eventName}
          </Text>

          <View className="flex-row items-center mb-2">
            <Ionicons name="location-outline" size={14} color={COLORS.gray} />
            <Text className="text-gray-400 text-sm ml-2" numberOfLines={1}>{item.eventLocation}</Text>
          </View>

          <View className="flex-row items-center mb-3">
            <Ionicons name="time-outline" size={14} color={COLORS.gray} />
            <Text className="text-gray-400 text-sm ml-2">{dateInfo.time}</Text>
          </View>

          {/* Ticket Code */}
          <View className="flex-row items-center justify-between pt-3 border-t border-dark-border">
            <View className="flex-row items-center">
              <Ionicons name="qr-code-outline" size={16} color={COLORS.primary} />
              <Text className="text-primary text-sm font-mono ml-2">{item.ticketCode}</Text>
            </View>

            {canShowQR(item) && (
              <View className="bg-primary/20 px-3 py-1 rounded-full">
                <Text className="text-primary text-xs">Xem QR</Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  // QR Code Modal
  const QRModal = () => {
    if (!selectedTicket) return null;
    const dateInfo = formatDate(selectedTicket.eventStartDate);

    return (
      <Modal
        visible={showQRModal}
        animationType="fade"
        transparent
        onRequestClose={() => setShowQRModal(false)}
      >
        <View className="flex-1 bg-black/95 justify-center items-center p-6">
          <View className="bg-dark-card rounded-3xl p-6 w-full max-w-sm border border-dark-border">
            {/* Close Button */}
            <TouchableOpacity
              onPress={() => setShowQRModal(false)}
              className="absolute top-4 right-4 z-10"
            >
              <Ionicons name="close-circle" size={32} color={COLORS.gray} />
            </TouchableOpacity>

            {/* Event Info */}
            <View className="items-center mb-6">
              <Text className="text-primary text-lg font-bold text-center mb-2">
                {selectedTicket.eventName}
              </Text>
              <Text className="text-gray-400 text-sm">{dateInfo.full}</Text>
              <Text className="text-gray-500 text-sm">{dateInfo.time}</Text>
            </View>

            {/* QR Code */}
            <View className="bg-white rounded-2xl p-6 items-center mb-6">
              <QRCode
                value={selectedTicket.ticketCode}
                size={200}
                backgroundColor="white"
                color="black"
              />
            </View>

            {/* Ticket Code */}
            <View className="items-center">
              <Text className="text-gray-400 text-sm mb-1">Mã vé</Text>
              <Text className="text-primary text-xl font-mono font-bold">
                {selectedTicket.ticketCode}
              </Text>
            </View>

            {/* Instruction */}
            <Text className="text-gray-500 text-xs text-center mt-4">
              Đưa mã QR này cho nhân viên để check-in
            </Text>
          </View>
        </View>
      </Modal>
    );
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-dark justify-center items-center">
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text className="text-white mt-4">Đang tải vé...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-dark" edges={["top"]}>
      {/* Header */}
      <View className="px-5 pt-4 pb-4">
        <Text className="text-white text-2xl font-bold">🎫 Vé của tôi</Text>
        <Text className="text-gray-500 text-sm mt-1">{tickets.length} vé</Text>
      </View>

      <FlatList
        data={tickets}
        keyExtractor={(item) => item.registrationId.toString()}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.primary}
            colors={[COLORS.primary]}
          />
        }
        renderItem={renderTicket}
        ListEmptyComponent={
          <View className="items-center py-20">
            <Ionicons name="ticket-outline" size={64} color={COLORS.gray} />
            <Text className="text-gray-500 text-lg mt-4">Bạn chưa có vé nào</Text>
            <Text className="text-gray-600 text-sm mt-2">Đăng ký sự kiện để nhận vé</Text>
          </View>
        }
      />

      <QRModal />
    </SafeAreaView>
  );
}