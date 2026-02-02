import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import MainTabs from "./MainTabs";
import EventDetailScreen from "../screens/Main/Events/EventDetailScreen";
import EventRegistrationScreen from "../screens/Main/Events/EventRegistrationScreen";
import MomentsScreen from "../screens/Main/Moments/MomentsScreen";
import EditProfileScreen from "../screens/Main/Profile/EditProfileScreen";

import type { User } from "../models/user";
import type { Event } from "../models/event";
import type { Activity } from "../models/registration";

export type RootStackParamList = {
  MainTabs: undefined;
  EventDetail: { eventSlug: string };
  EventRegistration: {
    event: Event;
    activities: Activity[];
    registeredIds: number[];
  };
  Moments: { eventId: number; eventName: string };
  EditProfile: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

interface AppNavigatorProps {
  user: User;
  onLogout: () => void;
  onUserUpdate: (user: User) => void;
}

export default function AppNavigator({
  user,
  onLogout,
  onUserUpdate,
}: AppNavigatorProps) {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
      }}
    >
      <Stack.Screen name="MainTabs">
        {() => (
          <MainTabs
            user={user}
            onLogout={onLogout}
            onUserUpdate={onUserUpdate}
          />
        )}
      </Stack.Screen>

      <Stack.Screen name="EventDetail">
        {({ route, navigation }) => (
          <EventDetailScreen
            eventSlug={route.params.eventSlug}
            user={user}
            onBack={() => navigation.goBack()}
            onRegister={(event, activities) => {
              navigation.navigate("EventRegistration", {
                event,
                activities,
                registeredIds: [],
              });
            }}
            onMoments={(eventId, eventName) => {
              navigation.navigate("Moments", { eventId, eventName });
            }}
          />
        )}
      </Stack.Screen>

      <Stack.Screen name="EventRegistration">
        {({ route, navigation }) => (
          <EventRegistrationScreen
            event={route.params.event}
            activities={route.params.activities}
            registeredActivityIds={route.params.registeredIds}
            onBack={() => navigation.goBack()}
            onSuccess={() => {
              navigation.popToTop();
            }}
          />
        )}
      </Stack.Screen>

      <Stack.Screen name="Moments">
        {({ route, navigation }) => (
          <MomentsScreen
            eventId={route.params.eventId}
            eventName={route.params.eventName}
            user={user}
            onBack={() => navigation.goBack()}
          />
        )}
      </Stack.Screen>

      <Stack.Screen name="EditProfile">
        {({ navigation }) => (
          <EditProfileScreen
            user={user}
            onBack={() => navigation.goBack()}
            onSave={(updatedUser) => {
              onUserUpdate(updatedUser);
              navigation.goBack();
            }}
          />
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );
}
