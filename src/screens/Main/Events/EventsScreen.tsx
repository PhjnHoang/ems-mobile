import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  TextInput,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import api from "../../../services/api";
import EventCard from "../../../components/ui/EventCard";
import type { Event } from "../../../models/event";
import type { User } from "../../../models/user";
import type { RootStackParamList } from "../../../navigation/AppNavigator";
import { COLORS } from "../../../constants";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

interface EventsScreenProps {
  user: User;
}

export default function EventsScreen({ user }: EventsScreenProps) {
  const navigation = useNavigation<NavigationProp>();
  const [events, setEvents] = useState<Event[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const fetchEvents = async () => {
    try {
      const response = await api.get("/events/public");
      const data = Array.isArray(response) ? response : [];
      setEvents(data);
      setFilteredEvents(data);
    } catch (error) {
      console.error("Error fetching events:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredEvents(events);
    } else {
      const filtered = events.filter(
        (event) =>
          event.eventName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          event.location?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          event.organizerName
            ?.toLowerCase()
            .includes(searchQuery.toLowerCase()),
      );
      setFilteredEvents(filtered);
    }
  }, [searchQuery, events]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchEvents();
  };

  const handleEventPress = (event: Event) => {
    navigation.navigate("EventDetail", {
      eventSlug: event.slug || event.eventId.toString(),
    });
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-dark justify-center items-center">
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text className="text-white mt-4">Đang tải sự kiện...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-dark" edges={["top"]}>
      <View className="px-5 pt-4 pb-4">
        <Text className="text-white text-2xl font-bold mb-4">📅 Sự kiện</Text>

        <View className="flex-row items-center bg-dark-card rounded-2xl px-4 border border-dark-border">
          <Ionicons name="search-outline" size={20} color={COLORS.gray} />
          <TextInput
            className="flex-1 text-white py-4 px-3 text-base"
            placeholder="Tìm kiếm sự kiện..."
            placeholderTextColor="#6B7280"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <Ionicons name="close-circle" size={20} color={COLORS.gray} />
            </TouchableOpacity>
          )}
        </View>

        <Text className="text-gray-500 text-sm mt-3">
          {filteredEvents.length} sự kiện được tìm thấy
        </Text>
      </View>

      <FlatList
        data={filteredEvents}
        keyExtractor={(item) => item.eventId.toString()}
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
        renderItem={({ item }) => (
          <EventCard event={item} onPress={() => handleEventPress(item)} />
        )}
        ListEmptyComponent={
          <View className="items-center py-20">
            <Text className="text-5xl mb-4">🔍</Text>
            <Text className="text-gray-500 text-lg">
              Không tìm thấy sự kiện
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}
