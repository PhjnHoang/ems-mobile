import React, { useState } from "react";
import { View, Platform, TouchableOpacity, Modal } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";

import HomeScreen from "../screens/Main/Home/HomeScreen";
import EventsScreen from "../screens/Main/Events/EventsScreen";
import MyTicketsScreen from "../screens/Main/Tickets/MyTicketsScreen";
import NewsScreen from "../screens/Main/News/NewsScreen";
import ProfileScreen from "../screens/Main/Profile/ProfileScreen";
import QRScannerScreen from "../screens/Organizer/QRScannerScreen";

import type { User } from "../models/user";
import { COLORS, ROLES } from "../constants";

const Tab = createBottomTabNavigator();

interface MainTabsProps {
  user: User;
  onLogout: () => void;
  onUserUpdate?: (user: User) => void;
}

export default function MainTabs({
  user,
  onLogout,
  onUserUpdate,
}: MainTabsProps) {
  const [showScanner, setShowScanner] = useState(false);

  const isOrganizer =
    user.role === ROLES.ORGANIZER || user.role === ROLES.SUPER_ADMIN;

  return (
    <>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarStyle: {
            backgroundColor: COLORS.darkCard,
            borderTopColor: COLORS.darkBorder,
            borderTopWidth: 1,
            height: Platform.OS === "ios" ? 85 : 70,
            paddingTop: 10,
            paddingBottom: Platform.OS === "ios" ? 25 : 10,
          },
          tabBarActiveTintColor: COLORS.primary,
          tabBarInactiveTintColor: COLORS.gray,
          tabBarLabelStyle: {
            fontSize: 10,
            fontWeight: "600" as const,
            marginTop: 2,
          },
          tabBarIcon: ({ focused, color }) => {
            let iconName: keyof typeof Ionicons.glyphMap;

            switch (route.name) {
              case "Home":
                iconName = focused ? "home" : "home-outline";
                break;
              case "Events":
                iconName = focused ? "calendar" : "calendar-outline";
                break;
              case "Scan":
                iconName = "qr-code";
                break;
              case "Tickets":
                iconName = focused ? "ticket" : "ticket-outline";
                break;
              case "News":
                iconName = focused ? "newspaper" : "newspaper-outline";
                break;
              case "Profile":
                iconName = focused ? "person" : "person-outline";
                break;
              default:
                iconName = "home-outline";
            }

            if (route.name === "Scan") {
              return (
                <View className="bg-primary w-14 h-14 rounded-full items-center justify-center -mt-6 shadow-lg">
                  <Ionicons name={iconName} size={28} color="#0A0A0A" />
                </View>
              );
            }

            return (
              <View
                className={`${focused ? "bg-primary/20 px-3 py-1.5 rounded-full" : ""}`}
              >
                <Ionicons name={iconName} size={22} color={color} />
              </View>
            );
          },
        })}
      >
        <Tab.Screen name="Home" options={{ tabBarLabel: "Trang chủ" }}>
          {() => <HomeScreen user={user} />}
        </Tab.Screen>

        <Tab.Screen name="Events" options={{ tabBarLabel: "Sự kiện" }}>
          {() => <EventsScreen user={user} />}
        </Tab.Screen>

        {/* Organizer: Scan QR button ở giữa */}
        {isOrganizer && (
          <Tab.Screen
            name="Scan"
            options={{
              tabBarLabel: "",
              tabBarButton: () => (
                <TouchableOpacity
                  onPress={() => setShowScanner(true)}
                  activeOpacity={0.8}
                  style={{
                    flex: 1,
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <View className="bg-primary w-14 h-14 rounded-full items-center justify-center -mt-4 shadow-lg">
                    <Ionicons name="qr-code" size={28} color="#0A0A0A" />
                  </View>
                </TouchableOpacity>
              ),
            }}
          >
            {() => <View />}
          </Tab.Screen>
        )}

        {/* User: Vé của tôi | Organizer: Tin tức */}
        {isOrganizer ? (
          <Tab.Screen
            name="News"
            component={NewsScreen}
            options={{ tabBarLabel: "Tin tức" }}
          />
        ) : (
          <Tab.Screen
            name="Tickets"
            component={MyTicketsScreen}
            options={{ tabBarLabel: "Vé của tôi" }}
          />
        )}

        <Tab.Screen name="Profile" options={{ tabBarLabel: "Hồ sơ" }}>
          {() => (
            <ProfileScreen
              user={user}
              onLogout={onLogout}
              onUserUpdate={onUserUpdate}
            />
          )}
        </Tab.Screen>
      </Tab.Navigator>

      {/* QR Scanner Modal for Organizer */}
      <Modal visible={showScanner} animationType="slide">
        <QRScannerScreen onClose={() => setShowScanner(false)} />
      </Modal>
    </>
  );
}
